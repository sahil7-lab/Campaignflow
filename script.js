import {
  initializeApp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";


const firebaseConfig = {

  apiKey:
    "AIzaSyC9rQiWEwvq8CmG5Jf-ozgNvBRyhb3Ex_4",

  authDomain:
    "sa7hil-58891.firebaseapp.com",

  projectId:
    "sa7hil-58891",

  storageBucket:
    "sa7hil-58891.firebasestorage.app",

  messagingSenderId:
    "587003472823",

  appId:
    "1:587003472823:web:659bd39c1b519788865632",

  measurementId:
    "G-4W9LY0MT4C"
};


const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const db = getFirestore(app);


let currentUser = null;


/* =========================
   MESSAGE
========================= */

function showMessage(text, success = false) {

  const message =
    document.getElementById("message");

  if (!message) return;

  message.textContent = text;

  message.style.color =
    success
      ? "#7ff0ad"
      : "#ff8585";
}


/* =========================
   FIREBASE ERROR
========================= */

function firebaseError(error) {

  switch (error.code) {

    case "auth/invalid-credential":
      return "Email या password गलत है।";

    case "auth/invalid-email":
      return "Email सही नहीं है।";

    case "auth/email-already-in-use":
      return "यह email पहले से registered है।";

    case "auth/weak-password":
      return "Password कम से कम 6 characters का रखें।";

    case "auth/too-many-requests":
      return "बहुत ज्यादा attempts हुए हैं। थोड़ी देर बाद कोशिश करें।";

    case "permission-denied":
      return "Firebase permission denied.";

    default:
      return error.message ||
        "Something went wrong.";
  }
}


/* =========================
   EMAIL LOGIN
========================= */

document
  .getElementById("loginBtn")
  ?.addEventListener(
    "click",
    async () => {

      const email =
        document
          .getElementById("email")
          ?.value
          .trim();

      const password =
        document
          .getElementById("password")
          ?.value;


      if (!email || !password) {

        showMessage(
          "Email और password डालें।"
        );

        return;
      }


      try {

        await signInWithEmailAndPassword(
          auth,
          email,
          password
        );


        showMessage(
          "Login successful!",
          true
        );


        setTimeout(() => {

          window.location.href =
            "dashboard.html";

        }, 500);


      } catch (error) {

        console.error(
          "Login error:",
          error
        );

        showMessage(
          firebaseError(error)
        );

      }

    }
  );


/* =========================
   CREATE ACCOUNT
========================= */

document
  .getElementById("signupBtn")
  ?.addEventListener(
    "click",
    async () => {

      const email =
        document
          .getElementById("email")
          ?.value
          .trim();

      const password =
        document
          .getElementById("password")
          ?.value;


      if (!email || !password) {

        showMessage(
          "Email और password डालें।"
        );

        return;
      }


      if (password.length < 6) {

        showMessage(
          "Password कम से कम 6 characters का होना चाहिए।"
        );

        return;
      }


      try {

        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );


        showMessage(
          "Account created successfully!",
          true
        );


        setTimeout(() => {

          window.location.href =
            "dashboard.html";

        }, 500);


      } catch (error) {

        console.error(
          "Signup error:",
          error
        );

        showMessage(
          firebaseError(error)
        );

      }

    }
  );


/* =========================
   FORGOT PASSWORD
========================= */

document
  .getElementById("forgotBtn")
  ?.addEventListener(
    "click",
    async () => {

      const email =
        document
          .getElementById("email")
          ?.value
          .trim();


      if (!email) {

        showMessage(
          "पहले email डालें।"
        );

        return;
      }


      try {

        await sendPasswordResetEmail(
          auth,
          email
        );


        showMessage(
          "Password reset email भेज दिया गया है।",
          true
        );


      } catch (error) {

        console.error(
          "Reset error:",
          error
        );

        showMessage(
          firebaseError(error)
        );

      }

    }
  );


/* =========================
   AUTH STATE
========================= */

onAuthStateChanged(
  auth,
  async (user) => {

    currentUser = user;


    const email =
      user?.email ||
      user?.phoneNumber ||
      "Guest";


    const userEmail =
      document.getElementById(
        "userEmail"
      );

    if (userEmail) {

      userEmail.textContent =
        email;

    }


    const profileEmail =
      document.getElementById(
        "profileEmail"
      );

    if (profileEmail) {

      profileEmail.textContent =
        "Email: " + email;

    }


    if (user) {

      await loadCampaigns();

    }

  }
);


/* =========================
   LOGOUT
========================= */

document
  .getElementById("logoutBtn")
  ?.addEventListener(
    "click",
    async () => {

      try {

        await signOut(auth);

        window.location.href =
          "index.html";

      } catch (error) {

        console.error(
          "Logout error:",
          error
        );

      }

    }
  );


/* =========================
   CREATE CAMPAIGN
========================= */

document
  .getElementById("createCampaign")
  ?.addEventListener(
    "click",
    async () => {

      if (!currentUser) {

        const message =
          document.getElementById(
            "campaignMessage"
          );

        if (message) {

          message.textContent =
            "Please login first.";

        }

        return;
      }


      const name =
        document
          .getElementById(
            "campaignName"
          )
          ?.value
          .trim();


      const goal =
        document
          .getElementById(
            "campaignGoal"
          )
          ?.value
          .trim();


      const description =
        document
          .getElementById(
            "campaignDescription"
          )
          ?.value
          .trim();


      const message =
        document.getElementById(
          "campaignMessage"
        );


      if (
        !name ||
        !goal ||
        !description
      ) {

        if (message) {

          message.textContent =
            "Please fill all fields.";

          message.style.color =
            "#ff8585";

        }

        return;
      }


      try {

        await addDoc(
          collection(
            db,
            "campaigns"
          ),
          {

            name: name,

            goal: goal,

            description: description,

            userId:
              currentUser.uid,

            userEmail:
              currentUser.email ||
              currentUser.phoneNumber ||
              null,

            clicks: 0,

            conversions: 0,

            createdAt:
              serverTimestamp()

          }
        );


        if (message) {

          message.textContent =
            "Campaign created successfully!";

          message.style.color =
            "#7ff0ad";

        }


        document
          .getElementById(
            "campaignName"
          )
          .value = "";


        document
          .getElementById(
            "campaignGoal"
          )
          .value = "";


        document
          .getElementById(
            "campaignDescription"
          )
          .value = "";


        await loadCampaigns();


      } catch (error) {

        console.error(
          "Campaign error:",
          error
        );


        if (message) {

          message.textContent =
            firebaseError(error);

          message.style.color =
            "#ff8585";

        }

      }

    }
  );


/* =========================
   LOAD CAMPAIGNS
========================= */

async function loadCampaigns() {

  const list =
    document.getElementById(
      "campaignList"
    );


  if (!list || !currentUser) {
    return;
  }


  try {

    const campaignQuery =
      query(
        collection(
          db,
          "campaigns"
        ),
        where(
          "userId",
          "==",
          currentUser.uid
        )
      );


    const snapshot =
      await getDocs(
        campaignQuery
      );


    list.innerHTML = "";


    const count =
      document.getElementById(
        "campaignCount"
      );


    if (count) {

      count.textContent =
        snapshot.size;

    }


    if (snapshot.empty) {

      list.innerHTML = `

        <div class="card">

          <h3>
            No campaigns yet
          </h3>

          <p>
            Create your first campaign.
          </p>

        </div>

      `;

      return;
    }


    snapshot.forEach(
      (doc) => {

        const data =
          doc.data();


        const card =
          document.createElement(
            "div"
          );


        card.className =
          "card";


        card.innerHTML = `

          <span class="badge">
            CAMPAIGN
          </span>

          <h3>
            ${escapeHTML(
              data.name || "Untitled"
            )}
          </h3>

          <p>
            ${escapeHTML(
              data.description || ""
            )}
          </p>

          <p>
            <strong>Goal:</strong>
            ${escapeHTML(
              data.goal || "-"
            )}
          </p>

          <p>
            Clicks:
            ${Number(data.clicks || 0)}
          </p>

          <p>
            Conversions:
            ${Number(data.conversions || 0)}
          </p>

        `;


        list.appendChild(
          card
        );

      }
    );


  } catch (error) {

    console.error(
      "Load campaigns error:",
      error
    );

  }

}


/* =========================
   HTML ESCAPE
========================= */

function escapeHTML(value) {

  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

}