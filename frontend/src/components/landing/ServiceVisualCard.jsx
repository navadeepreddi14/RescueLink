import { useState } from "react";

import { Link } from "react-router-dom";

import { motion } from "motion/react";

import {
    Play,
    X,
    ArrowUpRight,
    CheckCircle2
} from "lucide-react";

import RepairPreview from "./RepairPreview";

import useAssetAvailable from "../../hooks/useAssetAvailable";

export default function ServiceVisualCard({
    service
}) {

    const Icon = service.icon;

    const videoStatus =
        useAssetAvailable(service.video);

    const imageStatus =
        useAssetAvailable(service.image);

    const [playing, setPlaying] =
        useState(false);

    const [imageFailed, setImageFailed] =
        useState(false);

    const [videoFailed, setVideoFailed] =
        useState(false);

    const videoAvailable =
        videoStatus === "available" &&
        !videoFailed;

    return (

        <motion.article
            className="service-visual-card"
            initial={{
                opacity: 0,
                y: 25
            }}
            whileInView={{
                opacity: 1,
                y: 0
            }}
            viewport={{
                once: true,
                amount: 0.1
            }}
            transition={{
                duration: 0.45
            }}
        >

            {/* SERVICE MEDIA SECTION */}

            <div className="service-media">

                {playing && videoAvailable ? (

                    <>

                        <video
                            src={service.video}
                            controls
                            autoPlay
                            muted
                            playsInline
                            preload="none"
                            onError={() => {
                                setVideoFailed(true);
                                setPlaying(false);
                            }}
                        />

                        <button
                            type="button"
                            className="service-close-video"
                            aria-label="Close video"
                            onClick={() => setPlaying(false)}
                        >
                            <X size={19} />
                        </button>

                    </>

                ) : (

                    <>

                        {imageStatus === "available" &&
                            !imageFailed ? (

                            <img
                                src={service.image}
                                alt={service.title}
                                loading="lazy"
                                onError={() =>
                                    setImageFailed(true)
                                }
                            />

                        ) : (

                            <div className="service-media-fallback">

                                <Icon
                                    size={70}
                                    strokeWidth={1}
                                />

                                <span>
                                    {service.title}
                                </span>

                                <small>
                                    Interactive 3D preview below
                                </small>

                            </div>

                        )}

                        <div className="service-media-overlay" />

                        {videoAvailable && (

                            <button
                                type="button"
                                className="service-play"
                                aria-label={
                                    `Play ${service.title} demonstration`
                                }
                                onClick={() => setPlaying(true)}
                            >

                                <Play
                                    size={23}
                                    fill="currentColor"
                                />

                            </button>

                        )}

                    </>

                )}

                {!playing && (

                    <span className="service-number">
                        {service.number}
                    </span>

                )}

            </div>

            {/* SERVICE INFORMATION */}

            <div className="service-visual-body">

                <div className="service-visual-title">

                    <div className="service-visual-icon">

                        <Icon size={23} />

                    </div>

                    <h3>{service.title}</h3>

                </div>

                <p>{service.description}</p>

                {/* SERVICE PROCESS STEPS */}

                <div className="service-repair-steps">

                    <span>TYPICAL SERVICE PROCESS</span>

                    {service.steps.map(step => (

                        <div
                            className="service-repair-step"
                            key={step}
                        >

                            <CheckCircle2 size={16} />

                            {step}

                        </div>

                    ))}

                </div>

                {/* INTERACTIVE 3D REPAIR PREVIEW */}

                <RepairPreview
                    serviceId={service.id}
                />

                {/* REQUEST ASSISTANCE */}

                <Link
                    to="/login"
                    className="service-request-link"
                >

                    Request assistance

                    <ArrowUpRight size={18} />

                </Link>

            </div>

        </motion.article>

    );
}