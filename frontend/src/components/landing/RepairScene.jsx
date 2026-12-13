import { Suspense, useMemo, useRef } from "react";

import { Canvas, useFrame, useThree } from "@react-three/fiber";

import {
    useGLTF,
    OrbitControls,
    Center,
    Resize,
    Environment,
    Lightformer,
    Html
} from "@react-three/drei";

import { useReducedMotion } from "motion/react";

const VEHICLES = "/models/vehicles/";
const MECHANICS = "/models/mechanics/";

const scenes = {

    TYRE_PUNCTURE: {
        title: "Tyre Repair",
        objects: [
            {
                url: VEHICLES + "car.glb",
                size: 4,
                position: [0, 0, 0]
            },
            {
                url: MECHANICS + "pit-mechanic.glb",
                size: 1.7,
                position: [1.7, 0, 1.6],
                rotation: -Math.PI / 2
            },
            {
                url: MECHANICS + "toolbox.glb",
                size: 0.65,
                position: [2.5, 0, 1.5]
            }
        ]
    },

    BATTERY_JUMPSTART: {
        title: "Battery Assistance",
        objects: [
            {
                url: VEHICLES + "car.glb",
                size: 4,
                position: [0, 0, 0]
            },
            {
                url: MECHANICS + "mechanic.glb",
                size: 1.8,
                position: [2.6, 0, 0.6]
            },
            {
                url: MECHANICS + "red-toolbox.glb",
                size: 0.7,
                position: [2.6, 0, 1.7]
            }
        ]
    },

    FUEL_ASSISTANCE: {
        title: "Fuel Assistance",
        objects: [
            {
                url: VEHICLES + "suv.glb",
                size: 4,
                position: [0, 0, 0]
            },
            {
                url: MECHANICS + "mechanic.glb",
                size: 1.8,
                position: [-1.5, 0, 1.8]
            }
        ]
    },

    ENGINE_BREAKDOWN: {
        title: "Engine Inspection",
        objects: [
            {
                url: MECHANICS + "engine.glb",
                size: 2.3,
                position: [0, 0, 0]
            },
            {
                url: MECHANICS + "mechanic.glb",
                size: 1.8,
                position: [2, 0, 0]
            },
            {
                url: MECHANICS + "toolbox.glb",
                size: 0.7,
                position: [-1.8, 0, 0]
            }
        ]
    },

    TOWING: {
        title: "Vehicle Recovery",
        objects: [
            {
                url: MECHANICS + "tow-truck.glb",
                size: 5,
                position: [-1, 0, 0]
            },
            {
                url: VEHICLES + "car.glb",
                size: 2.7,
                position: [2.8, 0, 1.5]
            },
            {
                url: MECHANICS + "mechanic.glb",
                size: 1.1,
                position: [1, 0, 2]
            }
        ]
    },

    MINOR_REPAIR: {
        title: "Minor Repairs",
        objects: [
            {
                url: VEHICLES + "bike.glb",
                size: 2.5,
                position: [-0.7, 0, 0]
            },
            {
                url: MECHANICS + "female-mechanic.glb",
                size: 1.8,
                position: [1.5, 0, 0.6]
            },
            {
                url: MECHANICS + "red-toolbox.glb",
                size: 0.7,
                position: [1.8, 0, 1.8]
            }
        ]
    }
};

function Asset({ url, size, position, rotation = 0 }) {

    const { scene } = useGLTF(url);

    const model = useMemo(() => {

        const clone = scene.clone(true);

        clone.traverse(object => {

            if (object.isMesh) {
                object.castShadow = false;
                object.receiveShadow = false;
            }

        });

        return clone;

    }, [scene]);

    return (

        <group
            position={position}
            rotation={[0, rotation, 0]}
        >

            <Resize scale={size}>

                <Center bottom>

                    <primitive object={model} />

                </Center>

            </Resize>

        </group>

    );
}

function SceneObjects({ config, rotating }) {

    const group = useRef();
    const invalidate = useThree(state => state.invalidate);

    useFrame((_, delta) => {

        if (group.current && rotating) {
            group.current.rotation.y += Math.min(delta, 0.05) * 0.12;
            invalidate();
        }

    });

    return (

        <group ref={group}>

            {config.objects.map((object, index) => (

                <Asset
                    key={index}
                    {...object}
                />

            ))}

        </group>

    );
}

function Loading() {

    return (

        <Html center>

            <div style={{
                color: "white",
                background: "#0f172a",
                padding: "12px 20px",
                borderRadius: 12,
                whiteSpace: "nowrap"
            }}>

                Loading 3D scene...

            </div>

        </Html>

    );
}

export default function RepairScene({
    serviceId,
    rotating = false
}) {

    const reducedMotion = useReducedMotion();

    const config = scenes[serviceId];

    if (!config) {
        return <p>3D preview unavailable.</p>;
    }

    return (

        <div style={{
            height: 360,
            width: "100%",
            background:
                "radial-gradient(circle at center, #243b55, #080f1c)",
            borderRadius: 18,
            overflow: "hidden"
        }}>

            <Canvas
                frameloop={
                    rotating && !reducedMotion
                        ? "always"
                        : "demand"
                }
                dpr={1}
                gl={{
                    antialias: true,
                    powerPreference: "high-performance"
                }}
                camera={{
                    position: [8, 5, 8],
                    fov: 42
                }}
            >

                <ambientLight intensity={0.8} />

                <directionalLight
                    position={[5, 8, 5]}
                    intensity={3}
                />

                <directionalLight
                    position={[-5, 3, -5]}
                    intensity={2}
                    color="#38bdf8"
                />

                <Suspense fallback={<Loading />}>

                    <Environment resolution={64} frames={1}>

                        <Lightformer
                            intensity={3}
                            position={[0, 5, 0]}
                            scale={[10, 10, 1]}
                            rotation={[
                                Math.PI / 2,
                                0,
                                0
                            ]}
                        />

                        <Lightformer
                            intensity={2}
                            position={[5, 2, 3]}
                            scale={[5, 5, 1]}
                        />

                    </Environment>

                    <SceneObjects
                        key={serviceId}
                        config={config}
                        rotating={
                            rotating && !reducedMotion
                        }
                    />

                    

                </Suspense>

                <OrbitControls
                    target={[0, 0.8, 0]}
                    enablePan={false}
                    enableDamping
                    minDistance={5}
                    maxDistance={18}
                    maxPolarAngle={Math.PI / 2}
                />

            </Canvas>

        </div>

    );
}