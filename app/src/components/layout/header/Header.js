import React, { useState } from "react";
import { Link } from "react-router-dom";
import Logo from "../../../assets/logo.png";
import UserDropdown from "./UserDropdown";
import DefaultButton from "../../../core/buttons/DefaultButton";
import AddProjectModal from "../../project/AddProjectModal";
import { useProjectUpdate } from "../../../context/ProjectProvider";

const Header = () => {
  const { triggerProjectUpdate } = useProjectUpdate();
  const [openAddModal, setOpenAddModal] = useState(false);

  const handleAddSuccess = () => {
    triggerProjectUpdate();
  };

  return (
    <header className="sticky top-0 z-40 bg-white/15 backdrop-blur">
      <nav className="relative">
        <div className="flex w-full justify-between items-center px-4 py-3">
          <div className="flex items-center">
            <Link to="/" className="rounded-md flex items-center hover:no-underline">
              <img src={Logo} height={32} width={32} alt="Logo" />
            </Link>
          </div>

          <div className="flex flex-row items-center gap-3">
            <DefaultButton label="Add New Project" onClick={() => setOpenAddModal(true)} />
            <UserDropdown />
          </div>
        </div>
      </nav>
      <AddProjectModal isOpen={openAddModal} onClose={() => setOpenAddModal(false)} onSuccess={handleAddSuccess} />
    </header>
  );
};

export default Header;
