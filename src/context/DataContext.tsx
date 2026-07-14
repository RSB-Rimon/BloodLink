import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  doc, 
  query, 
  orderBy,
  setDoc,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from './AuthContext';
import { BloodRequest, UserProfile, DonationAppointment, BloodStock, BloodType, RequestStatus, DonationStatus, RequestUrgency } from '../types';
import { initialBloodRequests, initialDonors, initialAppointments, initialBloodStock } from '../data/mockData';

interface DataContextType {
  bloodRequests: BloodRequest[];
  donors: UserProfile[];
  appointments: DonationAppointment[];
  bloodStock: BloodStock[];
  loading: boolean;
  addBloodRequest: (request: Omit<BloodRequest, 'id' | 'createdAt' | 'unitsReceived' | 'status' | 'requestedByName'>) => Promise<void>;
  updateBloodRequestStatus: (id: string, status: RequestStatus, unitsReceived?: number) => Promise<void>;
  scheduleAppointment: (appointment: Omit<DonationAppointment, 'id' | 'createdAt' | 'status'>) => Promise<void>;
  updateAppointmentStatus: (id: string, status: DonationStatus) => Promise<void>;
  donateToRequest: (requestId: string, donorId: string, units: number) => Promise<void>;
  loadingAction: boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isDemo } = useAuth();
  const [bloodRequests, setBloodRequests] = useState<BloodRequest[]>([]);
  const [donors, setDonors] = useState<UserProfile[]>([]);
  const [appointments, setAppointments] = useState<DonationAppointment[]>([]);
  const [bloodStock, setBloodStock] = useState<BloodStock[]>(initialBloodStock);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingAction, setLoadingAction] = useState<boolean>(false);

  // Load / Sync Data
  useEffect(() => {
    // If we are in demo mode, or if firebase fails, load from localStorage with fallbacks
    if (isDemo || !db) {
      const cachedRequests = localStorage.getItem('bloodlink_requests');
      const cachedDonors = localStorage.getItem('bloodlink_donors');
      const cachedAppointments = localStorage.getItem('bloodlink_appointments');
      const cachedStock = localStorage.getItem('bloodlink_stock');

      setBloodRequests(cachedRequests ? JSON.parse(cachedRequests) : initialBloodRequests);
      setDonors(cachedDonors ? JSON.parse(cachedDonors) : initialDonors);
      setAppointments(cachedAppointments ? JSON.parse(cachedAppointments) : initialAppointments);
      setBloodStock(cachedStock ? JSON.parse(cachedStock) : initialBloodStock);
      setLoading(false);
      return;
    }

    setLoading(true);

    // 1. Sync Blood Requests
    const requestsQuery = query(collection(db, 'bloodRequests'), orderBy('createdAt', 'desc'));
    const unsubscribeRequests = onSnapshot(requestsQuery, (snapshot) => {
      const requestsData: BloodRequest[] = [];
      snapshot.forEach((doc) => {
        requestsData.push({ id: doc.id, ...doc.data() } as BloodRequest);
      });
      
      if (requestsData.length === 0) {
        // Seed initial data if blank in Firestore (to ensure beautiful interface)
        seedFirestoreRequests();
        setBloodRequests(initialBloodRequests);
      } else {
        setBloodRequests(requestsData);
      }
    }, (err) => {
      console.warn("Firestore requests sync error. Loading offline mock data:", err);
      setBloodRequests(initialBloodRequests);
    });

    // 2. Sync Donors/Users
    const unsubscribeDonors = onSnapshot(collection(db, 'users'), (snapshot) => {
      const donorsData: UserProfile[] = [];
      snapshot.forEach((doc) => {
        const u = doc.data() as UserProfile;
        if (u.role === 'donor') {
          donorsData.push(u);
        }
      });
      
      if (donorsData.length === 0) {
        setDonors(initialDonors);
      } else {
        // Merge registered donors with any unique mock donors to keep search rich
        const mergedDonors = [...donorsData];
        initialDonors.forEach(mockDonor => {
          if (!mergedDonors.some(d => d.uid === mockDonor.uid || d.email === mockDonor.email)) {
            mergedDonors.push(mockDonor);
          }
        });
        setDonors(mergedDonors);
      }
    }, (err) => {
      console.warn("Firestore donors sync error. Loading offline mock data:", err);
      setDonors(initialDonors);
    });

    // 3. Sync Appointments
    const appointmentsQuery = query(collection(db, 'appointments'), orderBy('createdAt', 'desc'));
    const unsubscribeAppointments = onSnapshot(appointmentsQuery, (snapshot) => {
      const appointmentsData: DonationAppointment[] = [];
      snapshot.forEach((doc) => {
        appointmentsData.push({ id: doc.id, ...doc.data() } as DonationAppointment);
      });
      
      if (appointmentsData.length === 0) {
        setAppointments(initialAppointments);
      } else {
        setAppointments(appointmentsData);
      }
    }, (err) => {
      console.warn("Firestore appointments sync error. Loading offline mock data:", err);
      setAppointments(initialAppointments);
    });

    // 4. Sync Blood Stock
    const unsubscribeStock = onSnapshot(collection(db, 'bloodStock'), (snapshot) => {
      const stockData: BloodStock[] = [];
      snapshot.forEach((doc) => {
        stockData.push(doc.data() as BloodStock);
      });
      if (stockData.length === 0) {
        seedFirestoreStock();
        setBloodStock(initialBloodStock);
      } else {
        setBloodStock(stockData);
      }
    }, (err) => {
      setBloodStock(initialBloodStock);
    });

    setLoading(false);

    return () => {
      unsubscribeRequests();
      unsubscribeDonors();
      unsubscribeAppointments();
      unsubscribeStock();
    };
  }, [isDemo]);

  // Helper to seed initial data in Firestore if empty
  const seedFirestoreRequests = async () => {
    try {
      for (const req of initialBloodRequests) {
        const { id, ...cleanReq } = req;
        await setDoc(doc(db, 'bloodRequests', id), cleanReq);
      }
    } catch (err) {
      console.error("Firestore seeding requests skipped/failed", err);
    }
  };

  const seedFirestoreStock = async () => {
    try {
      for (const stock of initialBloodStock) {
        await setDoc(doc(db, 'bloodStock', stock.bloodType), stock);
      }
    } catch (err) {
      console.error("Firestore seeding stock skipped/failed", err);
    }
  };

  // 1. Add Blood Request
  const addBloodRequest = async (requestData: Omit<BloodRequest, 'id' | 'createdAt' | 'unitsReceived' | 'status' | 'requestedByName'>) => {
    setLoadingAction(true);
    const newRequest: BloodRequest = {
      ...requestData,
      id: isDemo ? `req-${Date.now()}` : '',
      unitsReceived: 0,
      status: 'pending',
      requestedByName: user?.name || 'Anonymous Requester',
      createdAt: new Date().toISOString(),
    };

    if (isDemo || !db) {
      const updated = [newRequest, ...bloodRequests];
      setBloodRequests(updated);
      localStorage.setItem('bloodlink_requests', JSON.stringify(updated));
    } else {
      try {
        await addDoc(collection(db, 'bloodRequests'), {
          ...newRequest,
          createdAt: serverTimestamp() // Firestore native timestamp
        });
      } catch (err) {
        console.error("Error writing request to firestore, fallback to local:", err);
        const updated = [newRequest, ...bloodRequests];
        setBloodRequests(updated);
        localStorage.setItem('bloodlink_requests', JSON.stringify(updated));
      }
    }
    setLoadingAction(false);
  };

  // 2. Update Blood Request Status
  const updateBloodRequestStatus = async (id: string, status: RequestStatus, unitsReceived?: number) => {
    setLoadingAction(true);
    if (isDemo || !db) {
      const updated = bloodRequests.map(req => {
        if (req.id === id) {
          const uReceived = unitsReceived !== undefined ? unitsReceived : req.unitsReceived;
          const finalStatus = uReceived >= req.unitsNeeded ? 'fulfilled' as RequestStatus : status;
          return { ...req, status: finalStatus, unitsReceived: uReceived };
        }
        return req;
      });
      setBloodRequests(updated);
      localStorage.setItem('bloodlink_requests', JSON.stringify(updated));
      
      // Update stock units if fulfilled
      if (status === 'fulfilled') {
        const req = bloodRequests.find(r => r.id === id);
        if (req) {
          updateBloodStockUnits(req.bloodType, -req.unitsNeeded);
        }
      }
    } else {
      try {
        const updateData: any = { status };
        if (unitsReceived !== undefined) {
          updateData.unitsReceived = unitsReceived;
        }
        
        const reqDocRef = doc(db, 'bloodRequests', id);
        await updateDoc(reqDocRef, updateData);

        // Update blood stock if fulfilled
        if (status === 'fulfilled') {
          const req = bloodRequests.find(r => r.id === id);
          if (req) {
            await updateFirestoreStock(req.bloodType, -req.unitsNeeded);
          }
        }
      } catch (err) {
        console.error("Firestore update failed, fallback to local:", err);
        // local fallback
        const updated = bloodRequests.map(req => {
          if (req.id === id) {
            return { ...req, status, unitsReceived: unitsReceived ?? req.unitsReceived };
          }
          return req;
        });
        setBloodRequests(updated);
        localStorage.setItem('bloodlink_requests', JSON.stringify(updated));
      }
    }
    setLoadingAction(false);
  };

  // 3. Schedule Appointment
  const scheduleAppointment = async (appData: Omit<DonationAppointment, 'id' | 'createdAt' | 'status'>) => {
    setLoadingAction(true);
    const newApp: DonationAppointment = {
      ...appData,
      id: `app-${Date.now()}`,
      status: 'scheduled',
      createdAt: new Date().toISOString(),
    };

    if (isDemo || !db) {
      const updated = [newApp, ...appointments];
      setAppointments(updated);
      localStorage.setItem('bloodlink_appointments', JSON.stringify(updated));
    } else {
      try {
        await addDoc(collection(db, 'appointments'), {
          ...newApp,
          createdAt: serverTimestamp()
        });
      } catch (err) {
        console.error("Firestore app schedule failed, local fallback:", err);
        const updated = [newApp, ...appointments];
        setAppointments(updated);
        localStorage.setItem('bloodlink_appointments', JSON.stringify(updated));
      }
    }
    setLoadingAction(false);
  };

  // 4. Update Appointment Status
  const updateAppointmentStatus = async (id: string, status: DonationStatus) => {
    setLoadingAction(true);
    if (isDemo || !db) {
      const updated = appointments.map(app => {
        if (app.id === id) {
          return { ...app, status };
        }
        return app;
      });
      setAppointments(updated);
      localStorage.setItem('bloodlink_appointments', JSON.stringify(updated));

      // If completed, increment donor donation count & add to stock
      if (status === 'completed') {
        const app = appointments.find(a => a.id === id);
        if (app) {
          // Increment user donation count
          updateDonorCountLocal(app.donorId, app.bloodType, app.units);
        }
      }
    } else {
      try {
        const appDocRef = doc(db, 'appointments', id);
        await updateDoc(appDocRef, { status });

        if (status === 'completed') {
          const app = appointments.find(a => a.id === id);
          if (app) {
            await updateDonorCountFirestore(app.donorId, app.bloodType, app.units);
          }
        }
      } catch (err) {
        console.error("Firestore app update failed, local fallback:", err);
        const updated = appointments.map(app => {
          if (app.id === id) {
            return { ...app, status };
          }
          return app;
        });
        setAppointments(updated);
        localStorage.setItem('bloodlink_appointments', JSON.stringify(updated));
      }
    }
    setLoadingAction(false);
  };

  // 5. Donate Direct to Emergency Request
  const donateToRequest = async (requestId: string, donorId: string, units: number) => {
    setLoadingAction(true);
    const req = bloodRequests.find(r => r.id === requestId);
    if (!req) return;

    const newUnitsReceived = Math.min(req.unitsNeeded, req.unitsReceived + units);
    const isFulfilled = newUnitsReceived >= req.unitsNeeded;
    const finalStatus = isFulfilled ? 'fulfilled' as RequestStatus : 'pending' as RequestStatus;

    if (isDemo || !db) {
      // 1. Update Blood Request
      const updatedReqs = bloodRequests.map(r => {
        if (r.id === requestId) {
          return { ...r, unitsReceived: newUnitsReceived, status: finalStatus };
        }
        return r;
      });
      setBloodRequests(updatedReqs);
      localStorage.setItem('bloodlink_requests', JSON.stringify(updatedReqs));

      // 2. Create a completed appointment to log the donor's action
      const newApp: DonationAppointment = {
        id: `app-contrib-${Date.now()}`,
        donorId,
        donorName: user?.name || 'Anonymous Donor',
        bloodType: req.bloodType,
        units,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'completed',
        notes: `Emergency direct contribution to request for ${req.patientName} at ${req.hospital}`,
        hospital: req.hospital,
        createdAt: new Date().toISOString()
      };
      const updatedApps = [newApp, ...appointments];
      setAppointments(updatedApps);
      localStorage.setItem('bloodlink_appointments', JSON.stringify(updatedApps));

      // 3. Update Donor's local stats
      updateDonorCountLocal(donorId, req.bloodType, units);
    } else {
      try {
        const reqDocRef = doc(db, 'bloodRequests', requestId);
        await updateDoc(reqDocRef, {
          unitsReceived: newUnitsReceived,
          status: finalStatus
        });

        const newApp = {
          donorId,
          donorName: user?.name || 'Anonymous Donor',
          bloodType: req.bloodType,
          units,
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'completed',
          notes: `Emergency direct contribution to request for ${req.patientName} at ${req.hospital}`,
          hospital: req.hospital,
          createdAt: serverTimestamp()
        };
        await addDoc(collection(db, 'appointments'), newApp);

        await updateDonorCountFirestore(donorId, req.bloodType, units);
      } catch (err) {
        console.error("Direct donation firestore update failed:", err);
      }
    }
    setLoadingAction(false);
  };

  // Helper to update blood stock local
  const updateBloodStockUnits = (bloodType: BloodType, deltaUnits: number) => {
    const updated = bloodStock.map(stock => {
      if (stock.bloodType === bloodType) {
        const newUnits = Math.max(0, stock.units + deltaUnits);
        const trend = deltaUnits > 0 ? 'up' : deltaUnits < 0 ? 'down' : 'stable';
        return { ...stock, units: newUnits, trend } as BloodStock;
      }
      return stock;
    });
    setBloodStock(updated);
    localStorage.setItem('bloodlink_stock', JSON.stringify(updated));
  };

  // Helper to update stock in Firestore
  const updateFirestoreStock = async (bloodType: BloodType, deltaUnits: number) => {
    try {
      const stockDocRef = doc(db, 'bloodStock', bloodType);
      const current = bloodStock.find(s => s.bloodType === bloodType);
      if (current) {
        const newUnits = Math.max(0, current.units + deltaUnits);
        const trend = deltaUnits > 0 ? 'up' : deltaUnits < 0 ? 'down' : 'stable';
        await updateDoc(stockDocRef, { units: newUnits, trend });
      }
    } catch (err) {
      console.error("Error updating stock in firestore", err);
      updateBloodStockUnits(bloodType, deltaUnits);
    }
  };

  // Helper to update donor counts local
  const updateDonorCountLocal = (donorId: string, bloodType: BloodType, units: number) => {
    const updatedDonors = donors.map(d => {
      if (d.uid === donorId) {
        const currentCount = d.donationCount || 0;
        const newCount = currentCount + 1;
        const updatedBadges = [...(d.badges || [])];
        
        if (newCount === 1 && !updatedBadges.includes('Lifesaver')) {
          updatedBadges.push('Lifesaver');
        } else if (newCount === 5 && !updatedBadges.includes('Frequent Giver')) {
          updatedBadges.push('Frequent Giver');
        } else if (newCount === 10 && !updatedBadges.includes('Centurion')) {
          updatedBadges.push('Centurion');
        }

        return {
          ...d,
          donationCount: newCount,
          lastDonated: new Date().toISOString().split('T')[0],
          badges: updatedBadges
        };
      }
      return d;
    });
    setDonors(updatedDonors);
    localStorage.setItem('bloodlink_donors', JSON.stringify(updatedDonors));

    // Also add units to stock
    updateBloodStockUnits(bloodType, units);
  };

  // Helper to update donor count firestore
  const updateDonorCountFirestore = async (donorId: string, bloodType: BloodType, units: number) => {
    try {
      const donorDocRef = doc(db, 'users', donorId);
      const donorDoc = await updateDoc(donorDocRef, {
        donationCount: (user?.donationCount || 0) + 1,
        lastDonated: new Date().toISOString().split('T')[0]
      });

      // Update blood stock
      await updateFirestoreStock(bloodType, units);
    } catch (err) {
      console.error("Error updating donor firestore", err);
      updateDonorCountLocal(donorId, bloodType, units);
    }
  };

  return (
    <DataContext.Provider value={{
      bloodRequests,
      donors,
      appointments,
      bloodStock,
      loading,
      addBloodRequest,
      updateBloodRequestStatus,
      scheduleAppointment,
      updateAppointmentStatus,
      donateToRequest,
      loadingAction
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
