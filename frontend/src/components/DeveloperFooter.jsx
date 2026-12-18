import "../styles/premium/developer-footer.css";

const year = new Date().getFullYear();

export default function DeveloperFooter() {
    return (
        <footer className="rl-developer-footer">
            © {year} RescueLink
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