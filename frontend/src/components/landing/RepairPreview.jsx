import {
    Component,
    lazy,
    Suspense,
    useState,
    useEffect,
    useRef
} from "react";

import {
    Box,
    X,
    Pause,
    Play
} from "lucide-react";

import "../../styles/premium/repair-preview.css";

const RepairScene = lazy(
    () => import("./RepairScene")
);

class SceneErrorBoundary extends Component {

    constructor(props) {

        super(props);

        this.state = {
            failed: false
        };
    }

    static getDerivedStateFromError() {

        return {
            failed: true
        };
    }

    render() {

        if (this.state.failed) {

            return (

                <div className="repair-preview-error">

                    Unable to load the 3D preview.
                    Close and reopen to retry.

                </div>

            );
        }

        return this.props.children;
    }
}

export default function RepairPreview({ serviceId }) {

    const [open, setOpen] = useState(false);

    const [rotating, setRotating] = useState(false);

    const previewRef = useRef(null);

    useEffect(() => {

        function handleOtherPreview(event) {

            if (event.detail !== serviceId) {

                setOpen(false);
                setRotating(false);
            }
        }

        window.addEventListener(
            "rescuelink:repair-preview",
            handleOtherPreview
        );

        return () => {

            window.removeEventListener(
                "rescuelink:repair-preview",
                handleOtherPreview
            );
        };

    }, [serviceId]);

    useEffect(() => {

        if (!open || !previewRef.current) {
            return;
        }

        const observer = new IntersectionObserver(
            entries => {

                if (!entries[0].isIntersecting) {

                    setOpen(false);
                    setRotating(false);
                }
            },
            { threshold: 0 }
        );

        observer.observe(previewRef.current);

        return () => observer.disconnect();

    }, [open]);

    useEffect(() => {

        function handleVisibility() {

            if (document.hidden) {
                setRotating(false);
            }
        }

        document.addEventListener(
            "visibilitychange",
            handleVisibility
        );

        return () => {

            document.removeEventListener(
                "visibilitychange",
                handleVisibility
            );
        };

    }, []);

    function openPreview() {

        window.dispatchEvent(
            new CustomEvent(
                "rescuelink:repair-preview",
                { detail: serviceId }
            )
        );

        setRotating(false);
        setOpen(true);
    }

    function closePreview() {

        setRotating(false);
        setOpen(false);
    }

    return (

        <section
            ref={previewRef}
            className="repair-preview"
        >

            {!open ? (

                <button
                    type="button"
                    className="repair-preview-button"
                    onClick={openPreview}
                >

                    <Box size={19} />

                    Explore 3D Service

                </button>

            ) : (

                <>

                    <div className="repair-preview-header">

                        <span>

                            <Box size={18} />

                            Interactive 3D Preview

                        </span>

                        <div className="repair-preview-controls">

                            <button
                                type="button"
                                aria-label={
                                    rotating
                                        ? "Pause rotation"
                                        : "Resume rotation"
                                }
                                onClick={() =>
                                    setRotating(value => !value)
                                }
                            >

                                {rotating
                                    ? <Pause size={18} />
                                    : <Play size={18} />
                                }

                            </button>

                            <button
                                type="button"
                                aria-label="Close preview"
                                onClick={closePreview}
                            >

                                <X size={18} />

                            </button>

                        </div>

                    </div>

                    <SceneErrorBoundary>

                        <Suspense fallback={

                            <div className="repair-preview-loading">

                                Preparing 3D environment...

                            </div>

                        }>

                            <RepairScene
                                serviceId={serviceId}
                                rotating={rotating}
                            />

                        </Suspense>

                    </SceneErrorBoundary>

                    <p className="repair-preview-hint">

                        Drag to rotate · Scroll to zoom
                        · Illustrative service scene

                    </p>

                </>

            )}

        </section>

    );
}