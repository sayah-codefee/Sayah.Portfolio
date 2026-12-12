import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    serverTimestamp,
    query,
    orderBy,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyCQHXjJweLAvFndPQPFiO_wfX_X48HaCGLY",
    authDomain: "sayah-portfolio.firebaseapp.com",
    projectId: "sayah-portfolio",
    storageBucket: "sayah-portfolio.firebasestorage.app",
    messagingSenderId: "738790427473",
    appId: "1:738790427473:web:24cae989e42da73b162170",
    measurementId: "G-XKK3NZFYVC"
};

// Connect to Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Get HTML elements
const feedbackForm = document.getElementById("feedbackForm");
const feedbackList = document.getElementById("feedbackList");
const formStatus = document.getElementById("formStatus");
const submitButton = document.getElementById("submitFeedback");

// Display saved feedback
const feedbackQuery = query(
    collection(db, "feedback"),
    orderBy("createdAt", "desc")
);

onSnapshot(feedbackQuery, (snapshot) => {
    feedbackList.replaceChildren();

    if (snapshot.empty) {
        feedbackList.textContent =
            "No feedback yet. Be the first to share!";
        return;
    }

    snapshot.forEach((feedbackDoc) => {
        const feedback = feedbackDoc.data();

        const column = document.createElement("div");
        column.className = "col-md-6";

        const card = document.createElement("div");
        card.className = "bg-white border rounded-4 p-4 h-100";

       const name = document.createElement("h5");
        name.className = "fw-bold mb-2";
        name.style.color = "#000000";
        name.textContent = feedback.name || "Anonymous";

        const stars = document.createElement("p");
        stars.className = "mb-2";
        stars.style.color = "#FFC107";

        const rating = Number(feedback.rating) || 0;
        stars.textContent =
            "★".repeat(rating) + "☆".repeat(5 - rating);

        const message = document.createElement("p");
        message.className = "mb-2";
        message.style.color = "#777777";
        message.textContent = feedback.message || "";

        const date = document.createElement("small");
        date.className = "text-muted";

        if (feedback.createdAt) {
            date.textContent =
                feedback.createdAt.toDate().toLocaleDateString();
        }

        card.append(name, stars, message, date);
        column.appendChild(card);
        feedbackList.appendChild(column);
    });

}, (error) => {
    console.error("Could not load feedback:", error);
    feedbackList.textContent = "Unable to load feedback right now.";
});

// Submit feedback
feedbackForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    submitButton.disabled = true;
    submitButton.textContent = "Sending...";
    formStatus.textContent = "Please wait...";

    const formData = new FormData(feedbackForm);

    const feedback = {
        name: String(formData.get("name")).trim(),
        rating: Number(formData.get("rating")),
        message: String(formData.get("message")).trim(),
        createdAt: serverTimestamp()
    };

    let savedToDatabase = false;

    try {
        // Save feedback to Firestore
        await addDoc(collection(db, "feedback"), feedback);
        savedToDatabase = true;

        // Send feedback to your Gmail through FormSubmit
        const emailResponse = await fetch(feedbackForm.action, {
            method: "POST",
            body: formData,
            headers: {
                "Accept": "application/json"
            }
        });

        if (!emailResponse.ok) {
            throw new Error("Your feedback was saved, but email delivery failed.");
        }

        feedbackForm.reset();
        formStatus.textContent =
            "Thank you! Your feedback was saved and sent.";

    } catch (error) {
        console.error("Feedback submission error:", error);

        if (savedToDatabase) {
            formStatus.textContent =
                "Your feedback was saved and is visible below, but email delivery could not be confirmed.";
        } else {
            formStatus.textContent =
                "Unable to save feedback. Please try again.";
        }

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Send Feedback";
    }
});
