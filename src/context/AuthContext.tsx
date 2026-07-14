import React, { createContext, useContext, useState, useEffect } from "react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import { UserProfile, UserRole, BloodType } from "../types";
import { initialDonors } from "../data/mockData";

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  error: string | null;
  isDemo: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginDemo: (role: UserRole) => void;
  register: (
    email: string,
    password: string,
    profileData: Partial<UserProfile>,
  ) => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (data: Partial<UserProfile>) => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const isAuthProviderDisabledError = (err: any) => {
  const code = err?.code || "";
  const message = `${err?.message || ""}`.toLowerCase();
  return (
    code === "auth/operation-not-allowed" ||
    message.includes("operation-not-allowed") ||
    message.includes("email/password")
  );
};

const createLocalProfile = (
  email: string,
  profileData?: Partial<UserProfile>,
): UserProfile => ({
  uid: `local-${email.replace(/[^a-zA-Z0-9]/g, "-")}-${Date.now()}`,
  name: profileData?.name || email.split("@")[0] || "Local User",
  email,
  role: (profileData?.role as UserRole) || "donor",
  bloodType: (profileData?.bloodType as BloodType) || "O+",
  location: profileData?.location || "Local Session",
  phone: profileData?.phone || "",
  age: profileData?.age || 30,
  weight: profileData?.weight || 70,
  lastDonated: null,
  isAvailable: profileData?.isAvailable ?? true,
  createdAt: new Date().toISOString(),
  donationCount: 0,
  badges: ["Local Session"],
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isDemo, setIsDemo] = useState<boolean>(false);

  // Synchronize Auth State
  useEffect(() => {
    const savedLocalUser = localStorage.getItem("bloodlink_local_user");
    if (savedLocalUser) {
      setUser(JSON.parse(savedLocalUser));
      setIsDemo(false);
      setLoading(false);
      return;
    }

    // Try to restore demo user session from localStorage next
    const savedDemoUser = localStorage.getItem("bloodlink_demo_user");
    if (savedDemoUser) {
      setUser(JSON.parse(savedDemoUser));
      setIsDemo(true);
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(
      auth,
      async (firebaseUser: FirebaseUser | null) => {
        setLoading(true);
        if (firebaseUser) {
          try {
            // Fetch user profile from Firestore
            const userDocRef = doc(db, "users", firebaseUser.uid);
            const userDoc = await getDoc(userDocRef);

            if (userDoc.exists()) {
              setUser(userDoc.data() as UserProfile);
            } else {
              // Fallback profile if Firestore is blank or write failed
              const fallbackProfile: UserProfile = {
                uid: firebaseUser.uid,
                name:
                  firebaseUser.displayName ||
                  firebaseUser.email?.split("@")[0] ||
                  "User",
                email: firebaseUser.email || "",
                role: "donor",
                bloodType: "O+",
                location: "San Francisco, CA",
                phone: "",
                age: 30,
                weight: 70,
                lastDonated: null,
                isAvailable: true,
                createdAt: new Date().toISOString(),
                donationCount: 0,
                badges: ["First Step"],
              };
              // Create user document in Firestore
              await setDoc(userDocRef, fallbackProfile);
              setUser(fallbackProfile);
            }
            setIsDemo(false);
          } catch (err: any) {
            console.error(
              "Firestore user fetch error, loading local mock fallback:",
              err,
            );
            // Fallback if firestore is blocked or not fully set up
            const fallbackProfile: UserProfile = {
              uid: firebaseUser.uid,
              name: firebaseUser.email?.split("@")[0] || "User",
              email: firebaseUser.email || "",
              role: "donor",
              bloodType: "O+",
              location: "San Francisco, CA",
              phone: "",
              age: 30,
              weight: 70,
              lastDonated: null,
              isAvailable: true,
              createdAt: new Date().toISOString(),
              donationCount: 0,
              badges: ["First Step"],
            };
            setUser(fallbackProfile);
            setIsDemo(false);
          }
        } else {
          setUser(null);
          setIsDemo(false);
        }
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    localStorage.removeItem("bloodlink_demo_user");
    localStorage.removeItem("bloodlink_local_user");

    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      if (isAuthProviderDisabledError(err)) {
        const fallbackProfile = createLocalProfile(email);
        localStorage.setItem(
          "bloodlink_local_user",
          JSON.stringify(fallbackProfile),
        );
        setUser(fallbackProfile);
        setIsDemo(false);
        setLoading(false);
        return;
      }

      setError(err.message || "Failed to login");
      setLoading(false);
      throw err;
    }
  };

  const loginDemo = (role: UserRole) => {
    setLoading(true);
    setError(null);
    setIsDemo(true);

    let demoProfile: UserProfile;

    if (role === "admin") {
      demoProfile = {
        uid: "demo-admin-id",
        name: "Alex Vance (Admin)",
        email: "admin@bloodlink.org",
        role: "admin",
        bloodType: "A+",
        location: "San Francisco HQ",
        phone: "415-555-0100",
        age: 38,
        weight: 75,
        lastDonated: null,
        isAvailable: false,
        createdAt: new Date().toISOString(),
        donationCount: 0,
        badges: ["Administrator", "Elite Team"],
      };
    } else if (role === "recipient") {
      demoProfile = {
        uid: "demo-recipient-id",
        name: "Emily Davis",
        email: "emily@recipient.com",
        role: "recipient",
        bloodType: "AB-",
        location: "Palo Alto, CA",
        phone: "650-555-0112",
        age: 29,
        weight: 55,
        lastDonated: null,
        isAvailable: false,
        createdAt: new Date().toISOString(),
        donationCount: 0,
        badges: ["Recipient"],
      };
    } else {
      // Default to Michael Chen as a premium preloaded donor demo
      demoProfile = {
        ...initialDonors[1],
        uid: "demo-donor-id",
        role: "donor",
      };
    }

    localStorage.setItem("bloodlink_demo_user", JSON.stringify(demoProfile));
    setUser(demoProfile);
    setLoading(false);
  };

  const register = async (
    email: string,
    password: string,
    profileData: Partial<UserProfile>,
  ) => {
    setLoading(true);
    setError(null);
    localStorage.removeItem("bloodlink_demo_user");
    localStorage.removeItem("bloodlink_local_user");

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );
      const { user: firebaseUser } = userCredential;

      const newUserProfile: UserProfile = {
        uid: firebaseUser.uid,
        name: profileData.name || "Anonymous User",
        email: firebaseUser.email || email,
        role: (profileData.role as UserRole) || "donor",
        bloodType: (profileData.bloodType as BloodType) || "O+",
        location: profileData.location || "San Francisco, CA",
        phone: profileData.phone || "",
        age: profileData.age || 25,
        weight: profileData.weight || 65,
        lastDonated: null,
        isAvailable: profileData.isAvailable ?? true,
        createdAt: new Date().toISOString(),
        donationCount: 0,
        badges: ["First Step"],
      };

      // Save to Firestore
      try {
        await setDoc(doc(db, "users", firebaseUser.uid), newUserProfile);
      } catch (dbErr) {
        console.error("Error saving user profile to firestore", dbErr);
      }

      setUser(newUserProfile);
      setIsDemo(false);
    } catch (err: any) {
      if (isAuthProviderDisabledError(err)) {
        const fallbackProfile = createLocalProfile(email, profileData);
        localStorage.setItem(
          "bloodlink_local_user",
          JSON.stringify(fallbackProfile),
        );
        setUser(fallbackProfile);
        setIsDemo(false);
        setLoading(false);
        return;
      }

      setError(err.message || "Failed to register");
      setLoading(false);
      throw err;
    }
    setLoading(false);
  };

  const logout = async () => {
    setLoading(true);
    localStorage.removeItem("bloodlink_demo_user");
    localStorage.removeItem("bloodlink_local_user");
    try {
      if (!isDemo) {
        await signOut(auth);
      }
    } catch (err: any) {
      console.error("Logout error", err);
    } finally {
      setUser(null);
      setIsDemo(false);
      setLoading(false);
    }
  };

  const updateUserProfile = async (data: Partial<UserProfile>) => {
    if (!user) return;
    setError(null);

    const updatedProfile = { ...user, ...data };

    if (isDemo) {
      setUser(updatedProfile);
      localStorage.setItem(
        "bloodlink_demo_user",
        JSON.stringify(updatedProfile),
      );
    } else {
      try {
        await setDoc(doc(db, "users", user.uid), updatedProfile, {
          merge: true,
        });
        setUser(updatedProfile);
      } catch (err: any) {
        setError(err.message || "Failed to update profile");
        throw err;
      }
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        isDemo,
        login,
        loginDemo,
        register,
        logout,
        updateUserProfile,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
