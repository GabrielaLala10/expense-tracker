import React from "react";
import { FaDollarSign } from "react-icons/fa";

const Home = () => {
  return (
    <div className="h-[calc(100vh-100px)] text-white flex items-center justify-center p-4">
      <div className="text-center">
        <div className="mb-8">
          <div className="inline-block p-4 bg-white/10 rounded-full backdrop-blur-sm mb-6">
            <FaDollarSign size={40} />
          </div>
        </div>

        <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">Welcome</h1>

        <p className="text-xl md:text-2xl text-white/90 mb-8 font-light">Track your expenses with ease</p>
      </div>
    </div>
  );
};

export default Home;
