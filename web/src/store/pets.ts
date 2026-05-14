import { create } from 'zustand';

interface Pet {
  id: string;
  name: string;
  type: 'cat' | 'dog';
  breed: string;
  gender: string;
  birthday?: string;
  weight?: number;
  avatar?: string;
  personality?: string[];
  emotionRecords?: any[];
  _count?: {
    emotionRecords: number;
    healthRecords: number;
  };
}

interface PetsState {
  pets: Pet[];
  currentPet: Pet | null;
  isLoading: boolean;
  setPets: (pets: Pet[]) => void;
  setCurrentPet: (pet: Pet | null) => void;
  addPet: (pet: Pet) => void;
  updatePet: (id: string, data: Partial<Pet>) => void;
  removePet: (id: string) => void;
  setLoading: (loading: boolean) => void;
}

export const usePetsStore = create<PetsState>((set) => ({
  pets: [],
  currentPet: null,
  isLoading: false,

  setPets: (pets) => set({ pets, currentPet: pets[0] || null }),

  setCurrentPet: (pet) => set({ currentPet: pet }),

  addPet: (pet) => set((state) => ({
    pets: [pet, ...state.pets],
    currentPet: state.currentPet || pet,
  })),

  updatePet: (id, data) => set((state) => ({
    pets: state.pets.map(p => p.id === id ? { ...p, ...data } : p),
    currentPet: state.currentPet?.id === id
      ? { ...state.currentPet, ...data }
      : state.currentPet,
  })),

  removePet: (id) => set((state) => {
    const newPets = state.pets.filter(p => p.id !== id);
    return {
      pets: newPets,
      currentPet: state.currentPet?.id === id ? newPets[0] || null : state.currentPet,
    };
  }),

  setLoading: (isLoading) => set({ isLoading }),
}));
