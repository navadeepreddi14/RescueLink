import {
    Component,
    lazy,
    Suspense,
    useState
} from "react";

import {
    Rotate3D,
    RotateCcw,
    Play,
    Pause,
    Mouse,
    CarFront,
    ImageOff
} from "lucide-react";

import { useReducedMotion } from "motion/react";

import useAssetAvailable from "../../hooks/useAssetAvailable";

import "../../styles/premium/vehicles.css";

const VehicleScene = lazy(
    () => import("./VehicleScene")
);

function VehicleFallback({
    imagePath,
    title,
    icon: Icon = CarFront
}) {

    const imageStatus =
        useAssetAvailable(imagePath);

    const [imageError, setImageError] =
        useState(false);

    return (
        <div className="vehicle-fallback">

            {imageStatus === "available" &&
                !imageError ? (

                <img
                    src={imagePath}
                    alt={title}
                    className="vehicle-fallback-image"
                    onError={() => setImageError(true)}
                />

            ) : (

                <>
                    <Icon
                        size={110}
                        strokeWidth={1}
                    />

                    <h3>{title}</h3>

                    <p>
                        Realistic vehicle asset
                        not available yet.
                    </p>

                </>
            )}

        </div>
    );
}

class VehicleErrorBoundary extends Component {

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
            return this.props.fallback;
        }

        return this.props.children;
    }
}

export default function VehicleViewer({
    modelPath,
    imagePath,
    title = "Vehicle",
    description,
    icon = CarFront
}) {

    const reducedMotion = useReducedMotion();

    const modelStatus =
        useAssetAvailable(modelPath);

    const [autoRotate, setAutoRotate] =
        useState(true);

    const [resetKey, setResetKey] =
        useState(0);

    const fallback = (
        <VehicleFallback
            key={imagePath}
            imagePath={imagePath}
            title={title}
            icon={icon}
        />
    );

    return (
        <div className="vehicle-viewer">

            <div className="vehicle-viewer-header">

                <div>

                    <span>INTERACTIVE SHOWROOM</span>

                    <h3>{title}</h3>

                </div>

                <div className="vehicle-360">

                    {modelStatus === "available" ? (
                        <>
                            <Rotate3D size={17} />
                            360°
                        </>
                    ) : (
                        <>
                            <ImageOff size={16} />
                            Preview
                        </>
                    )}

                </div>

            </div>

            <div className="vehicle-canvas">

                {modelStatus === "checking" ? (

                    <div className="vehicle-loading">

                        <div className="rl-premium-spinner" />

                        Checking vehicle assets...

                    </div>

                ) : modelStatus === "available" ? (

                    <VehicleErrorBoundary
                        key={`${modelPath}-${resetKey}`}
                        fallback={fallback}
                    >

                        <Suspense
                            fallback={
                                <div className="vehicle-loading">

                                    <div className="rl-premium-spinner" />

                                    Loading 3D engine...

                                </div>
                            }
                        >

                            <VehicleScene
                                modelPath={modelPath}
                                autoRotate={
                                    autoRotate && !reducedMotion
                                }
                            />

                        </Suspense>

                    </VehicleErrorBoundary>

                ) : fallback}

            </div>

            {description && (
                <p className="vehicle-description">
                    {description}
                </p>
            )}

            {modelStatus === "available" && (

                <>
                    <div className="vehicle-controls">

                        <button
                            type="button"
                            disabled={Boolean(reducedMotion)}
                            onClick={() =>
                                setAutoRotate(value => !value)
                            }
                        >

                            {autoRotate
                                ? <Pause size={18} />
                                : <Play size={18} />
                            }

                            {autoRotate ? "Pause" : "Rotate"}

                        </button>

                        <button
                            type="button"
                            onClick={() =>
                                setResetKey(value => value + 1)
                            }
                        >

                            <RotateCcw size={18} />

                            Reset

                        </button>

                    </div>

                    <div className="vehicle-instructions">

                        <Mouse size={15} />

                        Drag to rotate · Scroll to zoom

                    </div>
                </>

            )}

        </div>
    );
}