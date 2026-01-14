// Import Firebase modules
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
 deleteDoc,
  updateDoc,
  doc
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-storage.js";


// 🔥 Your Firebase Config (replace with your own)
const firebaseConfig = {
  apiKey: "AIzaSyDOi_GhL2RpnSZwAgV7_JecvkorfstGTx4",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "final-hackhathon",
  messagingSenderId: "232186478714",
  appId: "1:612794641124:web:75f84ec73a5b84338a9af1",
  measurementId: "G-N64B1VDBV1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);



// ================= AUTH =================
signupBtn.onclick = async () => {
  try {
    await createUserWithEmailAndPassword(auth, email.value, password.value);
    message.innerText = "Signup successful";
  } catch (err) {
    message.innerText = err.message;
  }
};
loginBtn.onclick = async () => {
  try {
    await signInWithEmailAndPassword(auth, email.value, password.value);
  } catch (err) {
    message.innerText = err.message;
  }
};

logoutBtn.onclick = () => signOut(auth);

onAuthStateChanged(auth, user => {
  if (user) {
    auth-box.classList.add("hidden");
    dashboard.classList.remove("hidden");
    document.getElementById("user-email").innerText = user.email;
    loadBlogs();
  } else {
    auth-box.classList.remove("hidden");
    dashboard.classList.add("hidden");
  }
});

// ================= BLOG CRUD =================

// ➕ Add Blog
addBlog.onclick = async () => {
  const file = image.files[0];
  if (!file) return alert("Image required");

  const imgRef = ref(storage, `blogs/${Date.now()}_${file.name}`);
  await uploadBytes(imgRef, file);
  const imgURL = await getDownloadURL(imgRef);

  await addDoc(collection(db, "blogs"), {
    title: title.value,
    content: content.value,
    imgURL,
    imgPath: imgRef.fullPath
  });

  title.value = content.value = "";
  loadBlogs();
};

// 📥 Load Blogs
async function loadBlogs() {
  blogList.innerHTML = "";
  const snapshot = await getDocs(collection(db, "blogs"));

  snapshot.forEach(d => {
    const blog = d.data();

    blogList.innerHTML += `
      <div class="blog">
        <h4>${blog.title}</h4>
        <img src="${blog.imgURL}">
        <p>${blog.content}</p>

        <button onclick="editBlog('${d.id}')">Edit</button>
        <button onclick="deleteBlog('${d.id}', '${blog.imgPath}')">Delete</button>
      </div>
    `;
  });
}

// ❌ Delete Blog
window.deleteBlog = async (id, imgPath) => {
  await deleteDoc(doc(db, "blogs", id));
  await deleteObject(ref(storage, imgPath));
  loadBlogs();
};

// ✏️ Edit Blog
window.editBlog = async (id) => {
  const newTitle = prompt("New title");
  const newContent = prompt("New content");

  if (!newTitle || !newContent) return;

  await updateDoc(doc(db, "blogs", id), {
    title: newTitle,
    content: newContent
  });

  loadBlogs();
};
