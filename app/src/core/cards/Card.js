import React from "react";

const Card = ({ maxWidth = "max-w-xl", padding = "p-8 md:p-12", rounded = "rounded-3xl", children }) => {
  return <div className={`w-full ${maxWidth} backdrop-blur-xl bg-white/10 border border-white/20 ${rounded} shadow-2xl ${padding}`}>{children}</div>;
};

export default Card;
