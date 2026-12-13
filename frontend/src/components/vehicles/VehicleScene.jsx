import {
    Suspense,
    useMemo
} from "react";

import { Canvas } from "@react-three/fiber";

import {
    OrbitControls,
    useGLTF,
    Environment,
    Lightformer,
    ContactShadows,
    Center,
    Resize,
    Html
} from "@react-three/drei";

import { useReducedMotion } from "motion/react";

function VehicleModel({ modelPath }) {

    const { scene } = useGLTF(modelPath);

    const model = useMemo(
        () => scene.clone(true),
        [scene]
    );

    return (
        <Resize scale={4.5}>
            <Center>
                <primitive object={model} />
            </Center>
        </Resize>
    );
}

function LoadingModel() {

    return (
        <Html center>
            <div className="vehicle-loading">
                <div className="rl-premium-spinner" />
                <span>Loading vehicle...</span>
            </div>
        </Html>
    );
}

export default function VehicleScene({
    modelPath,
    autoRotate = false
}) {

    const reducedMotion = useReducedMotion();

    return (
        <Canvas
            frameloop={
                autoRotate && !reducedMotion
                    ? "always"
                    : "demand"
            }
            dpr={1}
            camera={{
                position: [6, 3, 7],
                fov: 40
            }}
            gl={{
                antialias: true,
                alpha: true,
                powerPreference: "high-performance"
            }}
        >

            <ambientLight intensity={0.7} />

            <directionalLight
                position={[5, 8, 5]}
                intensity={3}
            />

            <directionalLight
                position={[-5, 3, -5]}
                intensity={2}
                color="#38bdf8"
            />

            <spotLight
                position={[0, 8, 0]}
                intensity={70}
                angle={0.6}
                penumbra={1}
            />

            <Suspense fallback={<LoadingModel />}>

                <Environment
                    resolution={128}
                    frames={1}
                >

                    <Lightformer
                        intensity={4}
                        position={[0, 5, 0]}
                        rotation={[Math.PI / 2, 0, 0]}
                        scale={[10, 5]}
                    />

                    <Lightformer
                        intensity={3}
                        position={[-5, 2, 0]}
                        rotation={[0, Math.PI / 2, 0]}
                        scale={[8, 3]}
                    />

                    <Lightformer
                        intensity={2}
                        color="#38bdf8"
                        position={[5, 2, 0]}
                        rotation={[0, -Math.PI / 2, 0]}
                        scale={[8, 3]}
                    />

                </Environment>

                <VehicleModel
                    key={modelPath}
                    modelPath={modelPath}
                />

                <ContactShadows
                    position={[0, -1.1, 0]}
                    opacity={0.65}
                    scale={12}
                    blur={2.5}
                    far={5}
                    resolution={128}
                    frames={1}
                />

            </Suspense>

            <OrbitControls
                makeDefault
                enablePan={false}
                enableZoom
                enableRotate
                enableDamping
                dampingFactor={0.08}
                autoRotate={
                    autoRotate && !reducedMotion
                }
                autoRotateSpeed={1}
                minDistance={4}
                maxDistance={13}
                minPolarAngle={0.25}
                maxPolarAngle={Math.PI / 2}
            />

        </Canvas>
    );
}