(() => {
  const DEMO_OTP = "1234";
  const DURATION = 30;

  function setupOtp(id, timerId, feedbackId, variant) {
    const group = document.getElementById(id);
    const inputs = [...group.querySelectorAll("input")];
    const timer = document.getElementById(timerId);
    const feedback = document.getElementById(feedbackId);
    const verify = document.querySelector(`[data-verify="${variant}"]`);
    const resend = document.querySelector(`[data-resend="${variant}"]`);
    let seconds = DURATION;
    let interval;

    function message(text, type="") {
      feedback.textContent = text;
      feedback.className = `feedback ${variant}-feedback ${type}`.trim();
    }
    function getCode() { return inputs.map(input => input.value).join(""); }
    function updateFilled() {
      inputs.forEach(input => input.classList.toggle("filled", Boolean(input.value)));
    }
    function renderTimer() {
      const value = `00:${String(seconds).padStart(2,"0")}`;
      timer.textContent = variant === "premium" ? `Resend code in ${value}` : value;
      resend.disabled = seconds > 0;
      resend.classList.toggle("disabled", seconds > 0);
    }
    function startTimer() {
      clearInterval(interval);
      seconds = DURATION;
      renderTimer();
      interval = setInterval(() => {
        seconds = Math.max(0, seconds - 1);
        renderTimer();
        if (seconds === 0) clearInterval(interval);
      }, 1000);
    }
    function setCode(value) {
      const digits = value.replace(/\D/g,"").slice(0,4).split("");
      inputs.forEach((input,index) => input.value = digits[index] || "");
      updateFilled();
      inputs[Math.min(digits.length,3)].focus();
    }

    inputs.forEach((input,index) => {
      input.addEventListener("input", () => {
        const digits = input.value.replace(/\D/g,"");
        input.value = digits.slice(-1);
        updateFilled();
        if (input.value && index < inputs.length - 1) inputs[index+1].focus();
        message("");
      });
      input.addEventListener("keydown", event => {
        if (event.key === "Backspace" && !input.value && index > 0) {
          inputs[index-1].focus();
        }
        if (event.key === "ArrowLeft" && index > 0) {
          event.preventDefault(); inputs[index-1].focus();
        }
        if (event.key === "ArrowRight" && index < inputs.length-1) {
          event.preventDefault(); inputs[index+1].focus();
        }
      });
      input.addEventListener("paste", event => {
        const pasted = event.clipboardData?.getData("text") || "";
        if (pasted) {
          event.preventDefault();
          setCode(pasted);
        }
      });
    });

    verify.addEventListener("click", () => {
      const code = getCode();
      if (code.length !== 4) {
        message("Please enter all 4 digits.", "error");
        inputs.find(input => !input.value)?.focus();
        return;
      }
      if (code === DEMO_OTP) message("OTP verified successfully!", "success");
      else message("Invalid OTP. Please try again.", "error");
    });

    resend.addEventListener("click", () => {
      if (seconds > 0) return;
      inputs.forEach(input => input.value = "");
      updateFilled();
      startTimer();
      message("A new demo code is ready: 1234.", "success");
      inputs[0].focus();
    });

    startTimer();
  }

  setupOtp("basic-otp","basic-timer","basic-feedback","basic");
  setupOtp("premium-otp","premium-timer","premium-feedback","premium");
})();
