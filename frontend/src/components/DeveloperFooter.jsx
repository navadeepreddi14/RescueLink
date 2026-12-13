import "../styles/premium/developer-footer.css";

export default function DeveloperFooter() {
    return (
        <footer className="rl-developer-footer">
            © {new Date().getFullYear()} RescueLink
            {" | Developed by "}
            <a
                href="https://navadeepreddi.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
            >
                Navadeep Kumar Reddi
            </a>
        </footer>
    );
}