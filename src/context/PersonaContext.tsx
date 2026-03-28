import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';

type Persona = 'USER' | 'AGENT';

interface PersonaContextType {
  persona: Persona;
  setPersona: (persona: Persona) => void;
  togglePersona: () => void;
}

const PersonaContext = createContext<PersonaContextType | undefined>(undefined);

export const PersonaProvider = ({ children }: { children: ReactNode }) => {
  const [persona, setPersona] = useState<Persona>('USER');

  // Immediately apply theme state to the Document Root
  useEffect(() => {
    const root = document.documentElement;
    if (persona === 'AGENT') {
      root.setAttribute('data-theme', 'agent');
    } else {
      root.removeAttribute('data-theme');
    }
  }, [persona]);

  const togglePersona = () => {
    setPersona(prev => (prev === 'USER' ? 'AGENT' : 'USER'));
  };

  return (
    <PersonaContext.Provider value={{ persona, setPersona, togglePersona }}>
      {children}
    </PersonaContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const usePersona = () => {
  const context = useContext(PersonaContext);
  if (!context) {
    throw new Error('usePersona must be used within a PersonaProvider');
  }
  return context;
};
