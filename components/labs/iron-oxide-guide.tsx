const layers = [
  ['Fe₂O₃', 'Lớp ngoài tiếp xúc với oxy', '#a14e3c'],
  ['Fe₃O₄', 'Lớp giữa', '#48525c'],
  ['FeO', 'Lớp gần kim loại ở nhiệt độ cao', '#7a655a'],
  ['Fe', 'Lõi sắt', '#a4b0b8'],
] as const;

export function IronOxideGuide() {
  return <details className="iron-oxide-guide">
    <summary>Xem mặt cắt các lớp oxit sắt</summary>
    <div className="iron-oxide-content">
      <div className="iron-oxide-layers" aria-label="Mặt cắt minh họa từ không khí đến lõi sắt">
        <p>Phía không khí ↓</p>
        <ol>{layers.map(([formula, location, color]) => <li key={formula}>
          <span aria-hidden="true" style={{backgroundColor:color}}/><strong>{formula}</strong><span>{location}</span>
        </li>)}</ol>
      </div>
      <div>
        <p>Ở sắt bị oxi hóa trong không khí trên khoảng 570 °C, vảy oxit có thể gồm FeO sát lõi, Fe₃O₄ ở giữa và Fe₂O₃ ngoài cùng. Các lớp có thể cùng tồn tại. Mặt cắt minh họa vị trí của chúng.</p>
        <p>Một thí nghiệm với hạt sắt ghi nhận thứ tự <strong>Fe → FeO → Fe₃O₄ → Fe₂O₃</strong>. Nhiệt độ, lượng oxy và kích thước mẫu ảnh hưởng đến những oxit thu được.</p>
        <p className="lab-tip">Bảng số mol bên dưới dùng phương trình 3Fe + 2O₂ → Fe₃O₄ để tính lượng theo mô hình đơn giản.</p>
        <p className="iron-references"><a href="https://doi.org/10.1039/D3CP03484D">Nghiên cứu về các lớp oxit</a>
          <a href="https://www.sciencedirect.com/science/article/pii/S0016236125003928">Thí nghiệm theo dõi hạt sắt</a></p>
      </div>
    </div>
  </details>;
}