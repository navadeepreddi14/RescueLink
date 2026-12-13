import DeveloperFooter from "./components/DeveloperFooter";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";

import App from "./App.jsx";

import {
    ThemeProvider
} from "./context/ThemeContext";

import ThemeToggle
    from "./components/ui/ThemeToggle";

import "./styles/premium/tokens.css";
import "./styles/premium/global.css";
import "./styles/premium/components.css";

createRoot(
    document.getElementById("root")
).render(

    <StrictMode>

        <ThemeProvider>

            <>
            <App />
            <DeveloperFooter />
        </>

            <div className="rl-theme-floating">
                <ThemeToggle />
            </div>

        </ThemeProvider>

    </StrictMode>

);