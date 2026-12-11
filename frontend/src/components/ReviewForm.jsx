import { useEffect, useState } from "react";

import {

    createReview,

    getAssignmentReview

} from "../services/reviewService";

import "../styles/ServiceProgress.css";

const LABELS = {

    1: "Very Poor",

    2: "Poor",

    3: "Average",

    4: "Good",

    5: "Excellent"

};

export default function ReviewForm({ assignmentId }) {

    const [rating, setRating] = useState(0);

    const [comment, setComment] = useState("");

    const [existingReview, setExistingReview] =
        useState(null);

    const [loading, setLoading] = useState(true);

    const [busy, setBusy] = useState(false);

    const [error, setError] = useState("");

    const [loadFailed, setLoadFailed] =
        useState(false);

    useEffect(() => {

        let active = true;

        async function loadReview() {

            try {

                const result =
                    await getAssignmentReview(assignmentId);

                if (active) {

                    setExistingReview(result);

                    setLoadFailed(false);
                }

            } catch {

                if (active) {

                    setError("Unable to load review");

                    setLoadFailed(true);
                }

            } finally {

                if (active) setLoading(false);
            }
        }

        loadReview();

        return () => {
            active = false;
        };

    }, [assignmentId]);

    async function submitReview(event) {

        event.preventDefault();

        if (rating < 1 || rating > 5 || busy) {
            return;
        }

        setBusy(true);

        setError("");

        try {

            const result = await createReview(

                assignmentId,

                rating,

                comment.trim()
            );

            setExistingReview(result);

        } catch (err) {

            setError(

                err.response?.data?.message ||

                "Unable to submit review"
            );

        } finally {

            setBusy(false);
        }
    }

    if (loading) {

        return <p>Loading review...</p>;
    }

    if (loadFailed) {

        return (
            <div className="service-error">
                {error}
            </div>
        );
    }

    if (existingReview) {

        return (

            <section className="review-panel">

                <h3>Your Service Review</h3>

                <div className="review-stars">

                    {"★".repeat(existingReview.rating)}

                    {"☆".repeat(5 - existingReview.rating)}

                </div>

                <strong>

                    {existingReview.rating}/5

                </strong>

                <p>{existingReview.comment}</p>

                <div className="service-success">

                    Review submitted successfully.

                </div>

            </section>
        );
    }

    return (

        <form

            className="review-panel"

            onSubmit={submitReview}

        >

            <h3>Rate Your Service</h3>

            <p>

                How was your experience with the mechanic?

            </p>

            <div className="review-stars">

                {[1, 2, 3, 4, 5].map(value => (

                    <button

                        type="button"

                        key={value}

                        aria-label={`${value} stars`}

                        aria-pressed={rating === value}

                        disabled={busy}

                        className={

                            value <= rating

                                ? "star-selected"

                                : "star-unselected"

                        }

                        onClick={() => setRating(value)}

                    >

                        {value <= rating ? "★" : "☆"}

                    </button>

                ))}

            </div>

            {rating > 0 && (

                <p>

                    {LABELS[rating]} — {rating}/5

                </p>

            )}

            <textarea

                rows={4}

                maxLength={2000}

                value={comment}

                placeholder="Write your feedback (optional)"

                onChange={event =>

                    setComment(event.target.value)

                }

            />

            {error && (

                <div className="service-error">

                    {error}

                </div>

            )}

            <button

                type="submit"

                className="service-action"

                disabled={rating === 0 || busy}

            >

                {busy ? "Submitting..." : "Submit Review"}

            </button>

        </form>
    );
}