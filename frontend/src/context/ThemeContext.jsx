import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

const ThemeContext = createContext(null);

const STORAGE_KEY = "rescuelink_theme";

function getInitialTheme() {

    try {

        const savedTheme =
            localStorage.getItem(STORAGE_KEY);

        if (
            savedTheme === "light" ||
            savedTheme === "dark"
        ) {
            return savedTheme;
        }

    } catch {
        // Continue when storage is unavailable.
    }

    return "dark";
}

export function ThemeProvider({ children }) {

    const [theme, setTheme] = useState(getInitialTheme);

    useEffect(() => {

        document.documentElement.dataset.theme = theme;

        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch {
            // Theme still works without persistence.
        }

    }, [theme]);

    function toggleTheme() {

        setTheme(previous =>
            previous === "dark"
                ? "light"
                : "dark"
        );
    }

    return (

        <ThemeContext.Provider
            value={{
                theme,
                toggleTheme,
                isDark: theme === "dark"
            }}
        >
            {children}
        </ThemeContext.Provider>

    );
}

export function useTheme() {

    const context = useContext(ThemeContext);

    if (!context) {

        throw new Error(
            "useTheme must be used inside ThemeProvider"
        );
    }

    return context;
}