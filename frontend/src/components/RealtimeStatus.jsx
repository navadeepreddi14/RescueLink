export default function RealtimeStatus({

    connected,

    error

}) {

    return (

        <div className="realtime-status">

            <span

                className={
                    connected
                        ? "realtime-dot online"
                        : "realtime-dot offline"
                }

            />

            <span>

                {connected
                    ? "Real-time Connected"
                    : "Real-time Disconnected"}

            </span>

            {error && (

                <small>{error}</small>

            )}

        </div>
    );
}