Agrega Firebase a tu app web
Completed
Registrar app
2
Agrega el SDK de Firebase

Usar npm

Usar una etiqueta <script>
Si ya usas npm y un agrupador de módulos como Webpack o Rollup, puedes ejecutar el siguiente comando para instalar la versión más reciente del SDK (más información):

npm install firebase
Luego, inicializa Firebase y comienza a usar los SDK de los productos que quieres utilizar.

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyB2F-X9bNv62l_jTN8KuSga1NWPmD_OPQ0",
  authDomain: "movi-935b0.firebaseapp.com",
  projectId: "movi-935b0",
  storageBucket: "movi-935b0.firebasestorage.app",
  messagingSenderId: "626398168639",
  appId: "1:626398168639:web:ac82fe2612899b06579a8a",
  measurementId: "G-DXQ38PFT68"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
Nota: Esta opción utiliza el SDK de JavaScript modular, que proporciona un tamaño reducido del SDK.

Obtén más información sobre Firebase para la Web: primeros pasos, referencia de la API del SDK web y muestras