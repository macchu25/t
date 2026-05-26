import React, { createContext, useContext, useState, ReactNode } from 'react';

interface ProjectContextProps {
  puterUser: any;
  setPuterUser: (user: any) => void;
  currentProject: any;
  setCurrentProject: (proj: any) => void;
  // add other shared state as needed
}

const ProjectContext = createContext<ProjectContextProps | undefined>(undefined);

export const ProjectContextProvider = ({ children }: { children: ReactNode }) => {
  const [puterUser, setPuterUser] = useState(null);
  const [currentProject, setCurrentProject] = useState(null);

  return (
    <ProjectContext.Provider value={{ puterUser, setPuterUser, currentProject, setCurrentProject }}>
      {children}
    </ProjectContext.Provider>
  );
};

export const useProjectContext = () => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProjectContext must be used within a ProjectContextProvider');
  }
  return context;
};
