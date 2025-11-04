import { createPortal } from "react-dom";
import React from "react";

const BlankModal = ({ id, isOpen, onClose, children, width = "w-11/12 md:w-1/2", zIndex = "z-50" }) => {
  return createPortal(
    <div id={id} className={`z-50 fixed inset-0 overflow-y-scroll ${isOpen ? "" : "hidden"}`} aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-center justify-center min-h-screen text-center">
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm transition-all duration-300" onClick={onClose} />
        <div className={`${isOpen ? "modal-open" : ""} inline-block align-middle bg-white rounded-xl text-left overflow-hidden shadow-even ${width} ${zIndex}`}>
          <div className="relative bg-white p-6">{isOpen && children}</div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default BlankModal;
