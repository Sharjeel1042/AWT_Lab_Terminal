const AuthLayout = ({ title, children }) => (
  <div className="gutter mx-auto w-full max-w-[480px] pt-16">
    <h1 className="mb-8 text-center">{title}</h1>
    {children}
  </div>
);

export default AuthLayout;
