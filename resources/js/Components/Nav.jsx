import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { goTo } from "../lib/motion";

const ITEMS = [
    ["overview", "Overview"],
    ["context", "Context"],
    ["project", "Project"],
    ["statistics", "Statistics"],
    ["visualization", "Visualization"],
    ["findings", "Findings"],
    ["about", "About"],
];

export default function Nav() {
    const [active, setActive] = useState("overview");
    const [open, setOpen] = useState(false);
    useEffect(() => {
        const on = () =>
            setActive(
                ITEMS.filter(
                    ([id]) =>
                        document.getElementById(id).getBoundingClientRect()
                            .top <
                        innerHeight * 0.4,
                ).pop()?.[0] ?? "overview",
            );
        addEventListener("scroll", on, { passive: true });
        return () => removeEventListener("scroll", on);
    }, []);
    return (
        <nav className={active === "overview" ? "" : "solid"}>
            <b>JabarWheel</b>
            <button
                className="burger"
                aria-label="Menu"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
            >
                {open ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className={open ? "links open" : "links"}>
                {ITEMS.map(([id, label]) => (
                    <a
                        key={id}
                        href={"#" + id}
                        aria-current={active === id}
                        onClick={(e) => {
                            e.preventDefault();
                            setOpen(false);
                            goTo(id);
                        }}
                    >
                        {label}
                    </a>
                ))}
            </div>
        </nav>
    );
}
