import { Moon, Sun } from "lucide-react";

import { useTheme } from "../../context/ThemeContext";

export default function ThemeToggle() {

    const { isDark, toggleTheme } = useTheme();

    const label = isDark
        ? "Switch to light mode"
        : "Switch to dark mode";

    return (

        <button
            type="button"
            className="rl-theme-toggle"
            onClick={toggleTheme}
            aria-label={label}
            title={label}
        >

            {isDark
                ? <Sun size={19} />
                : <Moon size={19} />
            }

        </button>

    );
}