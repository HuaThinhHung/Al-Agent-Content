export interface BrandSettings {
  brandName: string
  products: string
  segment: string
  targetCustomer: string
  toneOfVoice: string
  description: string
  website: string
  priceRange: string
}

const defaults: BrandSettings = {
  brandName: "HUSSIO",
  products: "Áo sơ mi, vest, quần tây, polo, phụ kiện nam công sở",
  segment: "Mid-range đến Premium",
  targetCustomer: "Nam 22-40 tuổi, dân văn phòng, công chức, doanh nhân Việt Nam",
  toneOfVoice: "Chuyên nghiệp nhưng gần gũi, tự tin, truyền cảm hứng",
  description: "HUSSIO chuyên cung cấp trang phục nam công sở chất lượng cao, phong cách lịch sự và hiện đại. Màu sắc thương hiệu: xanh navy, đen, trắng, xám.",
  website: "hussio.vn",
  priceRange: "500.000 – 2.000.000 VNĐ",
}

class SettingsStore {
  private data: BrandSettings = { ...defaults }

  get(): BrandSettings { return { ...this.data } }

  update(partial: Partial<BrandSettings>): BrandSettings {
    this.data = { ...this.data, ...partial }
    return { ...this.data }
  }

  toPromptContext(): string {
    const s = this.data
    return `THÔNG TIN THƯƠNG HIỆU:
- Tên: ${s.brandName}
- Sản phẩm: ${s.products}
- Phân khúc: ${s.segment}
- Khách hàng: ${s.targetCustomer}
- Tone of Voice: ${s.toneOfVoice}
- Mô tả: ${s.description}
- Website: ${s.website}
- Giá: ${s.priceRange}`
  }
}

export const settingsStore = new SettingsStore()
