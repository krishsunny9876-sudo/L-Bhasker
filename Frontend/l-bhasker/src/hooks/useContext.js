import { createContext, useContext } from "react";

const userContext = createContext();

export const UserContextProvider = userContext.Provider;

export const useGlobal = () => {
    return useContext(userContext);
};