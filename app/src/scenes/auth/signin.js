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
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({ email: "", password: "" });

  const dispatch = useDispatch();
  const user = useSelector((state) => state.Auth.user);

  const validateForm = () => {
    const newErrors = { email: "", password: "" };
    let isValid = true;

    if (!email.trim()) {
      newErrors.email = "This field is Required";
      isValid = false;
    }

    if (!password.trim()) {
      newErrors.password = "This field is Required";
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
      const { user, token } = await api.post(`/user/signin`, { email, password });
      if (token) api.setToken(token);
      if (user) dispatch(setUser(user));
    } catch (e) {
      showError("Wrong login");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4">
      {user && <Redirect to="/" />}

      <Card>
        <div className="w-full space-y-6">
          <div className="text-center mb-8">
            <h1 className="font-bold text-3xl text-white mb-2 tracking-wide">Track your expenses</h1>
            <p className="text-white/70 text-sm">Sign in to your account</p>
          </div>

          <div>
            <div className="space-y-5">
              <Input id="email" label="Email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />

              <PasswordInput
                id="password"
                label="Password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSubmit(e)}
                error={errors.password}
              />

              <DefaultButton onClick={handleSubmit} label="Sign In" loading={isLoading} />
            </div>

            <div className="text-center mt-6">
              <p className="text-white/60 text-sm">
                Don`t have an account?{" "}
                <button
                  onClick={() => (window.location.href = "/auth/signup")}
                  className="text-white font-semibold hover:text-white/80 underline underline-offset-2 transition-colors">
                  Sign Up
                </button>
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
