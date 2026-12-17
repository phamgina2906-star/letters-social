import { useEffect, useRef, useState } from "react";
import Avatar from "./Avatar";
import { COVER_GRADIENTS, CUSTOM_FIELD_PRESETS } from "../data/profiles";
import { compressImageFile } from "../utils/image";

function EditProfileModal({ profile, onClose, onSave, onNotify }) {
  const [form, setForm] = useState(() => ({
    ...profile,
    skills: Array.isArray(profile.skills) ? [...profile.skills] : [],
    customFields: Array.isArray(profile.customFields)
      ? profile.customFields.map((item) => ({ ...item }))
      : []
  }));
  const [skillInput, setSkillInput] = useState("");
  const [customLabel, setCustomLabel] = useState("");
  const [customValue, setCustomValue] = useState("");
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const avatarInputRef = useRef(null);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleAvatarChange(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setIsUploadingAvatar(true);
    try {
      const compressed = await compressImageFile(file, {
        maxWidth: 360,
        maxHeight: 360,
        quality: 0.85
      });
      updateField("avatar", compressed);
    } catch (err) {
      onNotify?.(err.message || "Không thể tải ảnh đại diện.");
    } finally {
      setIsUploadingAvatar(false);
    }
  }

  function handleAddSkill(e) {
    e?.preventDefault();
    const cleaned = skillInput.trim();
    if (!cleaned) return;
    if (form.skills.length >= 10) {
      onNotify?.("Bạn có thể thêm tối đa 10 thẻ kỹ năng / sở thích.");
      return;
    }
    if (form.skills.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
      setSkillInput("");
      return;
    }
    updateField("skills", [...form.skills, cleaned]);
    setSkillInput("");
  }

  function handleRemoveSkill(skillToRemove) {
    updateField(
      "skills",
      form.skills.filter((s) => s !== skillToRemove)
    );
  }

  function handleAddCustomField() {
    const label = customLabel.trim();
    const value = customValue.trim();
    if (!label || !value) return;
    if (form.customFields.length >= 8) {
      onNotify?.("Bạn có thể thêm tối đa 8 mục thông tin cá nhân bổ sung.");
      return;
    }
    const next = [
      ...form.customFields,
      { id: `cf-${Date.now()}`, label, value }
    ];
    updateField("customFields", next);
    setCustomLabel("");
    setCustomValue("");
  }

  function handleEditCustomField(id, key, val) {
    updateField(
      "customFields",
      form.customFields.map((item) =>
        item.id === id ? { ...item, [key]: val } : item
      )
    );
  }

  function handleRemoveCustomField(id) {
    updateField(
      "customFields",
      form.customFields.filter((item) => item.id !== id)
    );
  }

  function handleSubmit(e) {
    e.preventDefault();
    const cleanedName = form.name.trim() || "Thành viên lớp";
    const cleanedHandle =
      form.handle
        .trim()
        .replace(/^@+/, "")
        .replace(/\s+/g, "")
        .toLowerCase() || "thanhvienlop";

    const pendingCustomFields = [...form.customFields];
    if (customLabel.trim() && customValue.trim() && pendingCustomFields.length < 8) {
      pendingCustomFields.push({
        id: `cf-${Date.now()}`,
        label: customLabel.trim(),
        value: customValue.trim()
      });
    }

    onSave({
      ...form,
      name: cleanedName,
      handle: cleanedHandle,
      role: form.role.trim(),
      bio: form.bio.trim(),
      location: form.location.trim(),
      major: form.major.trim(),
      email: form.email.trim(),
      customFields: pendingCustomFields.filter(
        (item) => item.label.trim() && item.value.trim()
      )
    });
    onClose();
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-profile-title"
      onClick={onClose}
    >
      <div
        className="modal-card edit-profile-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="edit-profile-title">✏️ Chỉnh sửa & thêm thông tin cá nhân</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Đóng"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="edit-profile-form">
          <div className="edit-profile-scroll">
            {/* Preview Cover + Avatar */}
            <div
              className="edit-cover-preview"
              style={{ background: form.cover }}
            >
              <div className="edit-avatar-group">
                <Avatar name={form.name} src={form.avatar} size="xl" />
                <div className="edit-avatar-actions">
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleAvatarChange}
                  />
                  <button
                    type="button"
                    className="btn-sm avatar-upload-btn"
                    onClick={() => avatarInputRef.current?.click()}
                    disabled={isUploadingAvatar}
                  >
                    {isUploadingAvatar ? "Đang xử lý..." : "📷 Đổi ảnh đại diện"}
                  </button>
                  {form.avatar && (
                    <button
                      type="button"
                      className="btn-sm avatar-remove-btn"
                      onClick={() => updateField("avatar", "")}
                    >
                      Xóa ảnh
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Cover Gradient Picker */}
            <div className="form-section">
              <label className="form-label">Màu ảnh bìa</label>
              <div className="cover-picker-row">
                {COVER_GRADIENTS.map((grad) => (
                  <button
                    key={grad.id}
                    type="button"
                    className={`cover-swatch ${
                      form.cover === grad.value ? "is-selected" : ""
                    }`}
                    style={{ background: grad.value }}
                    onClick={() => updateField("cover", grad.value)}
                    title={grad.label}
                    aria-label={`Chọn màu bìa ${grad.label}`}
                  />
                ))}
              </div>
            </div>

            {/* Basic Information */}
            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="prof-name">Tên hiển thị *</label>
                <input
                  id="prof-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  maxLength={36}
                  required
                  placeholder="Nhập tên của bạn..."
                />
              </div>

              <div className="form-group">
                <label htmlFor="prof-handle">Tên người dùng (@handle)</label>
                <input
                  id="prof-handle"
                  type="text"
                  value={form.handle}
                  onChange={(e) => updateField("handle", e.target.value)}
                  maxLength={24}
                  placeholder="vd: minh.anh"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="prof-role">Vai trò / Danh hiệu</label>
              <input
                id="prof-role"
                type="text"
                value={form.role}
                onChange={(e) => updateField("role", e.target.value)}
                maxLength={60}
                placeholder="VD: Sinh viên CNTT • Lớp Ứng dụng Web"
              />
            </div>

            <div className="form-group">
              <label htmlFor="prof-bio">Giới thiệu bản thân</label>
              <textarea
                id="prof-bio"
                rows={3}
                value={form.bio}
                onChange={(e) => updateField("bio", e.target.value)}
                maxLength={200}
                placeholder="Viết vài dòng thú vị về bạn..."
              />
              <span className="field-hint">{form.bio.length}/200 ký tự</span>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="prof-major">Chuyên ngành / Trường</label>
                <input
                  id="prof-major"
                  type="text"
                  value={form.major}
                  onChange={(e) => updateField("major", e.target.value)}
                  maxLength={60}
                  placeholder="VD: Kỹ thuật Phần mềm"
                />
              </div>

              <div className="form-group">
                <label htmlFor="prof-location">Địa điểm</label>
                <input
                  id="prof-location"
                  type="text"
                  value={form.location}
                  onChange={(e) => updateField("location", e.target.value)}
                  maxLength={50}
                  placeholder="VD: TP. Hồ Chí Minh"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="prof-email">Email hoặc liên kết liên hệ</label>
              <input
                id="prof-email"
                type="text"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                maxLength={80}
                placeholder="VD: ban@email.com"
              />
            </div>

            {/* Skills / Interests */}
            <div className="form-section">
              <label className="form-label" htmlFor="prof-skill-input">
                Kỹ năng & Sở thích ({form.skills.length}/10)
              </label>
              <div className="inline-add-row">
                <input
                  id="prof-skill-input"
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddSkill();
                    }
                  }}
                  maxLength={24}
                  placeholder="Nhập kỹ năng hoặc sở thích (VD: UI/UX, Nhiếp ảnh)..."
                />
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleAddSkill}
                  disabled={!skillInput.trim()}
                >
                  + Thêm
                </button>
              </div>
              {form.skills.length > 0 && (
                <div className="skill-tags editable-tags">
                  {form.skills.map((skill) => (
                    <span key={skill} className="skill-tag">
                      {skill}
                      <button
                        type="button"
                        className="tag-remove-btn"
                        onClick={() => handleRemoveSkill(skill)}
                        aria-label={`Xóa ${skill}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Custom Personal Info Fields */}
            <div className="form-section custom-fields-section">
              <label className="form-label">
                Thông tin cá nhân bổ sung ({form.customFields.length}/8)
              </label>
              <p className="field-hint">
                Thêm bất kỳ thông tin nào bạn muốn hiển thị trên hồ sơ (GitHub, Ngày sinh, CLB, Mục tiêu...).
              </p>

              <div className="preset-chips">
                {CUSTOM_FIELD_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    className="chip chip-xs"
                    onClick={() => setCustomLabel(preset.label)}
                  >
                    + {preset.label}
                  </button>
                ))}
              </div>

              {form.customFields.length > 0 && (
                <div className="custom-fields-list">
                  {form.customFields.map((item) => (
                    <div key={item.id} className="custom-field-row">
                      <input
                        type="text"
                        value={item.label}
                        onChange={(e) =>
                          handleEditCustomField(item.id, "label", e.target.value)
                        }
                        maxLength={28}
                        placeholder="Tên mục"
                        aria-label="Tên mục thông tin"
                      />
                      <input
                        type="text"
                        value={item.value}
                        onChange={(e) =>
                          handleEditCustomField(item.id, "value", e.target.value)
                        }
                        maxLength={80}
                        placeholder="Nội dung"
                        aria-label="Giá trị thông tin"
                      />
                      <button
                        type="button"
                        className="icon-btn danger"
                        onClick={() => handleRemoveCustomField(item.id)}
                        title="Xóa mục này"
                        aria-label="Xóa mục thông tin"
                      >
                        🗑️
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="custom-field-add-row">
                <input
                  type="text"
                  value={customLabel}
                  onChange={(e) => setCustomLabel(e.target.value)}
                  maxLength={28}
                  placeholder="Tên mục (VD: GitHub)"
                />
                <input
                  type="text"
                  value={customValue}
                  onChange={(e) => setCustomValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCustomField();
                    }
                  }}
                  maxLength={80}
                  placeholder="Nội dung (VD: github.com/ban)"
                />
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={handleAddCustomField}
                  disabled={!customLabel.trim() || !customValue.trim()}
                >
                  + Thêm mục
                </button>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Hủy
            </button>
            <button type="submit">💾 Lưu thông tin</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditProfileModal;
