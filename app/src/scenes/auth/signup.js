import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Redirect } from "react-router-dom";
import { setUser } from "../../redux/auth/actions";
import Input from "../../core/inputs/Input";
import PasswordInput from "../../core/inputs/PasswordInput";
import api from "../../services/api";
import { showError } from "../../utils";
import DefaultButton from "../../core/buttons/DefaultButton";
import Card from "../../core/cards/Card";

export default () => {
  const [name, setName] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({ name: "", organisation: "", email: "", password: "" });

  const dispatch = useDispatch();
  const user = useSelector((state) => state.Auth.user);

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = () => {
    const newErrors = { name: "", organisation: "", email: "", password: "" };
    let isValid = true;

    if (!name.trim()) {
      newErrors.name = "This field is Required";
      isValid = false;
    }

    if (!email.trim()) {
      newErrors.email = "This field is Required";
      isValid = false;
    } else if (!validateEmail(email)) {
      newErrors.email = "Please enter a valid email address";
      isValid = false;
    }

    if (!organisation.trim()) {
      newErrors.organisation = "This field is Required";
      isValid = false;
    }

    if (!password.trim()) {
      newErrors.password = "This field is Required";
      isValid = false;
    } else if (password.trim().length < 6) {
      newErrors.password = "Password must be at least 6 characters";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const { user, token } = await api.post(`/user/signup`, { name, email, organisation, password });
      if (token) api.setToken(token);
      if (user) dispatch(setUser(user));
    } catch (e) {
      showError("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4">
      {user && <Redirect to="/" />}

      <Card maxWidth="max-w-4xl">
        <div className="w-full space-y-6">
          <div className="text-center mb-8">
            <h1 className="font-bold text-3xl text-white mb-2 tracking-wide">Create your account</h1>
            <p className="text-white/70 text-sm">Sign up to start tracking expenses</p>
          </div>

          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Input id="name" label="Name" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />

              <Input id="email" label="Email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />

              <Input
                id="organisation"
                label="Organisation name"
                placeholder="Organisation name"
                value={organisation}
                onChange={(e) => setOrganisation(e.target.value)}
                error={errors.organisation}
              />

              <PasswordInput
                id="password"
                label="Password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSubmit(e)}
                error={errors.password}
              />
            </div>

            <div className="mt-6">
              <DefaultButton onClick={handleSubmit} label="Sign Up" loading={isLoading} />
            </div>

            <div className="text-center mt-6">
              <p className="text-white/60 text-sm">
                Already have an account?{" "}
                <button
                  onClick={() => (window.location.href = "/auth/signin")}
                  className="text-white font-semibold hover:text-white/80 underline underline-offset-2 transition-colors">
                  Sign In
                </button>
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
