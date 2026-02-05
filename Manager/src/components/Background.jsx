const Background = () => {
  return (
    <div className="fixed inset-0 -z-10">
      <spline-viewer
        class="absolute inset-0 h-full w-full"
        url="https://prod.spline.design/LzH3TxEq7DckGwB8/scene.splinecode"
      ></spline-viewer>
    </div>
  );
};

export default Background;


