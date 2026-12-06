export interface VnProvince {
  name: string;
  districts: Record<string, string[]>;
}

export const VN_LOCATIONS: VnProvince[] = [
  {
    name: 'TP. Hồ Chí Minh',
    districts: {
      'Quận 1': ['P. Bến Nghé', 'P. Bến Thành', 'P. Đa Kao', 'P. Tân Định', 'P. Nguyễn Thái Bình'],
      'Quận 3': ['P. Võ Thị Sáu', 'P. 1', 'P. 2', 'P. 4', 'P. 5', 'P. 9'],
      'Quận 7': ['P. Tân Phong', 'P. Tân Phú', 'P. Phú Mỹ', 'P. Bình Thuận', 'P. Tân Kiểng'],
      'Quận Bình Thạnh': ['P. 1', 'P. 2', 'P. 17', 'P. 22', 'P. 25', 'P. 26'],
      'TP. Thủ Đức': ['P. Thảo Điền', 'P. An Phú', 'P. Hiệp Bình Chánh', 'P. Linh Trung', 'P. Long Thạnh Mỹ'],
      'Quận Tân Bình': ['P. 2', 'P. 4', 'P. 12', 'P. 13', 'P. 14', 'P. 15'],
      'Quận Gò Vấp': ['P. 1', 'P. 3', 'P. 7', 'P. 10', 'P. 14', 'P. 17'],
      'Quận Phú Nhuận': ['P. 1', 'P. 2', 'P. 7', 'P. 9', 'P. 15'],
    },
  },
  {
    name: 'Hà Nội',
    districts: {
      'Quận Hoàn Kiếm': ['P. Hàng Trống', 'P. Tràng Tiền', 'P. Hàng Bạc', 'P. Phan Chu Trinh', 'P. Lý Thái Tổ'],
      'Quận Ba Đình': ['P. Điện Biên', 'P. Kim Mã', 'P. Liễu Giai', 'P. Ngọc Khánh', 'P. Giảng Võ'],
      'Quận Cầu Giấy': ['P. Dịch Vọng', 'P. Dịch Vọng Hậu', 'P. Trung Hòa', 'P. Yên Hòa', 'P. Nghĩa Tân'],
      'Quận Đống Đa': ['P. Láng Hạ', 'P. Láng Thượng', 'P. Ô Chợ Dừa', 'P. Trung Liệt', 'P. Khâm Thiên'],
      'Quận Thanh Xuân': ['P. Nhân Chính', 'P. Thanh Xuân Trung', 'P. Khương Trung', 'P. Thượng Đình'],
      'Quận Nam Từ Liêm': ['P. Mỹ Đình 1', 'P. Mỹ Đình 2', 'P. Mễ Trì', 'P. Trung Văn', 'P. Tây Mỗ'],
      'Quận Hai Bà Trưng': ['P. Bạch Mai', 'P. Minh Khai', 'P. Vĩnh Tuy', 'P. Lê Đại Hành'],
      'Quận Hà Đông': ['P. Mộ Lao', 'P. Văn Quán', 'P. Quang Trung', 'P. Dương Nội'],
    },
  },
  {
    name: 'Đà Nẵng',
    districts: {
      'Quận Hải Châu': ['P. Hải Châu 1', 'P. Thạch Thang', 'P. Hòa Thuận Đông', 'P. Bình Hiên'],
      'Quận Sơn Trà': ['P. An Hải Bắc', 'P. Phước Mỹ', 'P. Mân Thái', 'P. Nại Hiên Đông'],
      'Quận Ngũ Hành Sơn': ['P. Mỹ An', 'P. Khuê Mỹ', 'P. Hòa Hải', 'P. Hòa Quý'],
      'Quận Thanh Khê': ['P. Chính Gián', 'P. Vĩnh Trung', 'P. Thạc Gián', 'P. Xuân Hà'],
    },
  },
  {
    name: 'Hải Phòng',
    districts: {
      'Quận Hồng Bàng': ['P. Hoàng Văn Thụ', 'P. Minh Khai', 'P. Sở Dầu', 'P. Thượng Lý'],
      'Quận Ngô Quyền': ['P. Máy Tơ', 'P. Lạc Viên', 'P. Gia Viên', 'P. Đằng Giang'],
      'Quận Lê Chân': ['P. An Biên', 'P. Cát Dài', 'P. Dư Hàng Kênh', 'P. Vĩnh Niệm'],
    },
  },
  {
    name: 'Cần Thơ',
    districts: {
      'Quận Ninh Kiều': ['P. Tân An', 'P. An Cư', 'P. Xuân Khánh', 'P. Hưng Lợi', 'P. An Khánh'],
      'Quận Cái Răng': ['P. Lê Bình', 'P. Hưng Phú', 'P. Hưng Thạnh', 'P. Ba Láng'],
      'Quận Bình Thủy': ['P. Bình Thủy', 'P. Trà Nóc', 'P. An Thới'],
    },
  },
  {
    name: 'Bình Dương',
    districts: {
      'TP. Thủ Dầu Một': ['P. Phú Cường', 'P. Hiệp Thành', 'P. Chánh Nghĩa', 'P. Phú Hòa'],
      'TP. Thuận An': ['P. Lái Thiêu', 'P. An Phú', 'P. Bình Hòa', 'P. Thuận Giao'],
      'TP. Dĩ An': ['P. Dĩ An', 'P. An Bình', 'P. Đông Hòa', 'P. Tân Đông Hiệp'],
    },
  },
  {
    name: 'Đồng Nai',
    districts: {
      'TP. Biên Hòa': ['P. Tân Hiệp', 'P. Tân Phong', 'P. Thống Nhất', 'P. Tam Hiệp', 'P. Trảng Dài'],
      'Huyện Long Thành': ['TT. Long Thành', 'Xã An Phước', 'Xã Lộc An'],
    },
  },
  {
    name: 'Khánh Hòa',
    districts: {
      'TP. Nha Trang': ['P. Lộc Thọ', 'P. Vĩnh Hải', 'P. Tân Lập', 'P. Phước Hải', 'P. Vĩnh Nguyên'],
      'TP. Cam Ranh': ['P. Cam Lộc', 'P. Cam Lợi', 'P. Ba Ngòi'],
    },
  },
  {
    name: 'Quảng Ninh',
    districts: {
      'TP. Hạ Long': ['P. Bãi Cháy', 'P. Hồng Hải', 'P. Hồng Gai', 'P. Bạch Đằng', 'P. Hùng Thắng'],
      'TP. Cẩm Phả': ['P. Cẩm Trung', 'P. Cẩm Thành', 'P. Cẩm Bình'],
    },
  },
  {
    name: 'Thừa Thiên Huế',
    districts: {
      'TP. Huế': ['P. Vĩnh Ninh', 'P. Phú Hội', 'P. Xuân Phú', 'P. Vỹ Dạ', 'P. An Cựu'],
    },
  },
  {
    name: 'Bà Rịa – Vũng Tàu',
    districts: {
      'TP. Vũng Tàu': ['P. 1', 'P. 2', 'P. 3', 'P. Thắng Tam', 'P. Nguyễn An Ninh'],
      'TP. Bà Rịa': ['P. Phước Trung', 'P. Phước Hiệp', 'P. Long Toàn'],
    },
  },
  {
    name: 'Lâm Đồng',
    districts: {
      'TP. Đà Lạt': ['P. 1', 'P. 2', 'P. 3', 'P. 4', 'P. 8', 'P. 10'],
      'TP. Bảo Lộc': ['P. 1', 'P. 2', 'P. B’Lao'],
    },
  },
  {
    name: 'Nghệ An',
    districts: {
      'TP. Vinh': ['P. Trường Thi', 'P. Hưng Bình', 'P. Lê Mao', 'P. Hà Huy Tập', 'P. Quang Trung'],
    },
  },
  {
    name: 'Thanh Hóa',
    districts: {
      'TP. Thanh Hóa': ['P. Lam Sơn', 'P. Điện Biên', 'P. Đông Vệ', 'P. Ba Đình'],
    },
  },
  {
    name: 'Bắc Ninh',
    districts: {
      'TP. Bắc Ninh': ['P. Suối Hoa', 'P. Tiền An', 'P. Ninh Xá', 'P. Võ Cường'],
      'TP. Từ Sơn': ['P. Đông Ngàn', 'P. Đình Bảng', 'P. Trang Hạ'],
    },
  },
  {
    name: 'Tỉnh / Thành khác',
    districts: {
      'Trung tâm TP / Thị xã': ['Phường / Xã trung tâm'],
      'Huyện / Khu vực khác': ['Xã / Thị trấn'],
    },
  },
];

export function isValidVnPhone(input: string): boolean {
  const digits = input.replace(/[\s.-]/g, '').replace(/^\+84/, '0');
  return /^0(3|5|7|8|9)[0-9]{8}$/.test(digits);
}
