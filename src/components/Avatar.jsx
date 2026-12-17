import { getAvatarInfo } from "../utils/avatar";

function Avatar({
  name = "Thành viên",
  src = "",
  size = "md",
  className = "",
  onClick,
  title
}) {
  const { initials, color } = getAvatarInfo(name);
  const classes = `avatar avatar-${size} ${onClick ? "is-clickable" : ""} ${className}`.trim();

  if (onClick) {
    return (
      <button
        type="button"
        className={classes}
        style={src ? undefined : { backgroundColor: color }}
        onClick={onClick}
        title={title || `Xem hồ sơ ${name}`}
        aria-label={title || `Xem hồ sơ ${name}`}
      >
        {src ? <img src={src} alt={name} className="avatar-img" /> : initials}
      </button>
    );
  }

  return (
    <div
      className={classes}
      style={src ? undefined : { backgroundColor: color }}
      title={title}
      aria-hidden={src ? undefined : "true"}
    >
      {src ? <img src={src} alt={name} className="avatar-img" /> : initials}
    </div>
  );
}

export default Avatar;
