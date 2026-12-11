// import React from "react";
// import Dashboard from "./Dashhboard";
// import TopBar from "./TopBar";
// import { useEffect, useState } from "react";
// import axios from "axios";

// const Home = () => {
//   const [loading, setLoading] = useState(true);

//   const FRONTEND_URL =
//     process.env.REACT_APP_FRONTEND_URL || "http://localhost:3003";
//   const API_URL =
//     process.env.REACT_APP_API_URL || "http://localhost:3002";

//   useEffect(() => {
//     axios
//       .get(`${API_URL}/allholdings`, { withCredentials: true })
//       .then((res) => {
//         console.log("Logged in user:", res.data);
//         setLoading(false);
//       })
//       .catch(() => {
//         window.location.href = `${FRONTEND_URL}/login`;
//       });
//   }, []);
//   return (
//     <>
//       <TopBar />
//       <Dashboard />
//     </>
//   );
// };

// export default Home;


import React, { useEffect, useState } from "react";
import Dashboard from "./Dashhboard";
import TopBar from "./TopBar";
import axios from "axios";

const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:3002";

const FRONTEND_URL =
  process.env.REACT_APP_FRONTEND_URL || "http://localhost:3003";

const Home = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get(`${API_URL}/allholdings`, {
        withCredentials: true,
      })
      .then((res) => {
        console.log("Logged in user:", res.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Authentication failed:", error);
        window.location.href = `${FRONTEND_URL}/login`;
      });
  }, []);

  if (loading) {
    return <h2>Loading...</h2>;
  }

  return (
    <>
      <TopBar />
      <Dashboard />
    </>
  );
};

export default Home;

