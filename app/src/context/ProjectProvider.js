import React, { createContext, useContext, useState } from "react";

const ProjectContext = createContext();

export const ProjectProvider = ({ children }) => {
  const [updateTrigger, setUpdateTrigger] = useState(0);

  const triggerProjectUpdate = () => {
    setUpdateTrigger((prev) => prev + 1);
  };

  return <ProjectContext.Provider value={{ updateTrigger, triggerProjectUpdate }}>{children}</ProjectContext.Provider>;
};

export const useProjectUpdate = () => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error("useProjectUpdate must be used within ProjectProvider");
  }
  return context;
};
