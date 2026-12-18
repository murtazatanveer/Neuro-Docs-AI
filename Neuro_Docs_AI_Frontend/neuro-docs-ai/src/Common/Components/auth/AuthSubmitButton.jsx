export default function AuthSubmitButton({
  children,
  loading = false,
  disabled = false,
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type="submit"
      disabled={isDisabled}
      {...props}
      className={`w-full py-2.5 px-5 rounded-full text-sm font-medium leading-none transition-[background-color,transform] duration-150 ${
        isDisabled
          ? "bg-disabled-bg text-disabled-text cursor-not-allowed"
          : "bg-primary hover:bg-primary-dark active:scale-[0.97] text-white cursor-pointer"
      }`}
    >
      {children}
    </button>
  );
}
