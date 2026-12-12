import { useEffect, useState } from "react";

const assetCache = new Map();

export default function useAssetAvailable(path) {

    const [result, setResult] = useState({
        path: null,
        status: "checking"
    });

    useEffect(() => {

        if (!path) {
            return;
        }

        if (assetCache.has(path)) {

            setResult({
                path,
                status: assetCache.get(path)
            });

            return;
        }

        const controller = new AbortController();

        async function checkAsset() {

            try {

                const response = await fetch(path, {
                    method: "HEAD",
                    signal: controller.signal
                });

                const type = (
                    response.headers.get("content-type") || ""
                ).toLowerCase();

                const available =
                    response.ok &&
                    !type.includes("text/html") &&
                    !type.includes("application/json");

                const status = available
                    ? "available"
                    : "missing";

                assetCache.set(path, status);

                setResult({
                    path,
                    status
                });

            } catch (error) {

                if (error.name !== "AbortError") {

                    setResult({
                        path,
                        status: "missing"
                    });

                }
            }
        }

        checkAsset();

        return () => controller.abort();

    }, [path]);

    if (!path) {
        return "missing";
    }

    return result.path === path
        ? result.status
        : "checking";
}