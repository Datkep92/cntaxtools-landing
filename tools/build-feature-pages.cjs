'use strict';
// Sinh các trang con theo từng tab của EXE. Chạy: node tools/build-feature-pages.cjs
// Chỉ ghi vào các thư mục trang con và sitemap.xml; không đụng trang chủ/công cụ cũ.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const ORIGIN = 'https://cntaxtools.com';
const LASTMOD = '2026-12-02';
const VERSION = '1.9.18';
const dl = `https://github.com/Datkep92/HoaDonNhe/releases/download/v${VERSION}/CN-Tax-Tools-v${VERSION}.exe`;
const setup = `https://github.com/Datkep92/HoaDonNhe/releases/download/v${VERSION}/CN-Tax-Tools-Setup-v${VERSION}.exe`;

const features = [
  {
    slug: 'tong-quan', title: 'Tổng quan hóa đơn và doanh thu CNTaxTools',
    h1: 'Tổng quan hóa đơn và doanh thu trong CNTaxTools',
    desc: 'Trang Tổng quan CNTaxTools gom mua vào, bán ra, doanh thu, dòng tiền và việc cần đối chiếu theo từng MST và kỳ. Xem ảnh giao diện thật và cách đọc số liệu.',
    keywords: 'tổng quan hóa đơn, quản lý hóa đơn, doanh thu mua vào bán ra, dòng tiền kế toán, CNTaxTools',
    image: 'tong-quan.png', alt: 'Giao diện Tổng quan CNTaxTools: biểu đồ mua vào bán ra, cảnh báo và các thẻ dòng tiền',
    intro: 'Tab Tổng quan là nơi nhìn nhanh tình hình của từng mã số thuế trước khi đi vào chi tiết. Các con số được lấy từ cùng kho hóa đơn với tab Dữ liệu, nên bạn không phải nhập lại hay đối chiếu chéo hai nơi.',
    bullets: [
      'Xem số liệu mua vào, bán ra và diễn biến theo tháng cho MST đang chọn.',
      'Xem các nhóm cần xử lý như chứng từ thiếu, hóa đơn chưa có XML gốc hoặc khoản cần kiểm lại.',
      'Theo dõi dòng tiền, công nợ và đối chiếu ngân hàng ngay trên cùng một màn hình.',
      'Chuyển sang tab Dữ liệu để mở danh sách hóa đơn khi cần xem chứng từ gốc.'
    ],
    steps: [
      'Chọn MST trong danh sách bên trái, sau đó chọn kỳ cần xem.',
      'Đọc các thẻ tổng hợp và biểu đồ; phần “Cần kiểm tra” liệt kê việc còn tồn.',
      'Bấm vào nhóm cần xử lý để đi tới danh sách chứng từ tương ứng.'
    ],
    notes: [
      'Chênh lệch giữa mua vào và bán ra là khoản cần đối chiếu, không được gọi là lợi nhuận kế toán.',
      'Số liệu phản ánh chứng từ đã lưu trong ứng dụng; chứng từ chưa tải sẽ không xuất hiện.'
    ],
    faq: [
      ['Tổng quan có tự tính thuế phải nộp không?', 'Không. Đây là bảng theo dõi từ dữ liệu hóa đơn đã lưu; số thuế và nghĩa vụ phải đối chiếu với tờ khai theo quy định.'],
      ['Vì sao biểu đồ khác với dữ liệu tôi thấy ở tab Dữ liệu?', 'Hai nơi dùng chung nguồn hóa đơn nhưng phạm vi lọc khác nhau (kỳ, chiều mua/bán, trạng thái). Hãy đối chiếu bộ lọc đang áp dụng.']
    ]
  },
  {
    slug: 'tra-cuu-va-tai', title: 'Tra cứu và tải hóa đơn điện tử hàng loạt | CNTaxTools',
    h1: 'Tra cứu và tải hóa đơn điện tử hàng loạt',
    desc: 'Tra cứu và tải hóa đơn điện tử mua vào, bán ra theo khoảng ngày trên CNTaxTools. Hỗ trợ hóa đơn có mã, máy tính tiền, XML, Excel, bảng kê và tải bù khi cổng bận.',
    keywords: 'tải hóa đơn điện tử, tra cứu hóa đơn, tải bảng kê, hóa đơn máy tính tiền, tải XML hàng loạt',
    image: 'tai-hoa-don.png', alt: 'Giao diện tra cứu và tải hóa đơn CNTaxTools với bộ lọc ngày và danh sách kết quả',
    intro: 'Tab Tra cứu & tải dùng để tìm và tải chứng từ từ cổng thuế cho MST đã khai báo. Bạn chọn khoảng ngày, chiều hóa đơn và định dạng cần lấy; ứng dụng lưu kết quả vào kho dữ liệu của đúng MST đó.',
    bullets: [
      'Chọn một hoặc cả hai chiều: mua vào, bán ra.',
      'Chọn nhóm hóa đơn điện tử có mã, hóa đơn máy tính tiền hoặc cả hai.',
      'Tải XML, Excel, HTML và bảng kê; bật tải PDF gốc riêng khi cần.',
      'Tự thử lại lượt tải bị lỗi tạm thời và có thể chạy tải bù cho khoảng trước đó.'
    ],
    steps: [
      'Đăng nhập cổng hóa đơn điện tử của MST cần lấy dữ liệu.',
      'Chọn từ ngày, đến ngày và chiều hóa đơn rồi bấm bắt đầu tải.',
      'Theo dõi số hóa đơn đã tải, đã có sẵn và lỗi trên thanh tiến độ; bấm mở thư mục để xem kết quả.'
    ],
    notes: [
      'Kết quả phụ thuộc tài khoản, phiên đăng nhập và tình trạng cổng của nhà cung cấp; ứng dụng không bảo đảm tải được mọi hóa đơn.',
      'Bản tra cứu từ dữ liệu cổng không phải là XML gốc có chữ ký số. Phân biệt rõ hai loại chứng từ khi xuất nộp.',
      'Auto Sync, tải bù và quét lần đầu không tự xuất bảng kê Excel; hãy dùng nút xuất bảng kê khi cần.'
    ],
    faq: [
      ['Có tải được hóa đơn của nhiều MST cùng lúc không?', 'Mỗi MST dùng một phiên riêng để tránh nhầm tài khoản. Bạn chọn từng MST trong danh sách rồi chạy lượt tải tương ứng.'],
      ['Gặp lỗi “đã có sẵn” thì có tải lại không?', 'Ứng dụng giữ tệp cũ và báo đã có sẵn; chỉ tải lại khi bạn chủ động chọn luồng phù hợp hoặc xóa tệp trong thư mục dữ liệu.']
    ]
  },
  {
    slug: 'du-lieu', title: 'Quản lý và xuất dữ liệu hóa đơn | CNTaxTools',
    h1: 'Quản lý và xuất dữ liệu hóa đơn',
    desc: 'Xem hóa đơn, hàng hóa và đối tác theo bộ lọc; đối chiếu dữ liệu với XML, mở PDF gốc và xuất Excel, chứng từ MISA hoặc file chuẩn cục thuế trong CNTaxTools.',
    keywords: 'quản lý hóa đơn, xuất Excel hóa đơn, đối chiếu hóa đơn, chứng từ MISA, file chuẩn cục thuế',
    image: 'du-lieu.png', alt: 'Giao diện Dữ liệu CNTaxTools với danh sách hóa đơn và các nút xuất file',
    intro: 'Sau khi hóa đơn đã được tải về, tab Dữ liệu dùng để kiểm và xuất. Bạn lọc theo kỳ, chiều mua/bán, trạng thái và nhà cung cấp rồi xuất đúng danh sách đang xem.',
    bullets: [
      'Ba nhóm xem: Hóa đơn, Hàng hóa và Đối tác, cùng chung bộ lọc.',
      'Đối chiếu bản ghi dữ liệu với XML gốc và đánh dấu chứng từ chưa có nguồn.',
      'Mở PDF gốc đã lưu ngay từ dòng hóa đơn.',
      'Xuất danh sách chi tiết, bảng kê theo mẫu, chứng từ MISA và file chuẩn cục thuế.'
    ],
    steps: [
      'Chọn MST và kỳ cần làm việc, rồi chuyển sang nhóm Hóa đơn / Hàng hóa / Đối tác.',
      'Dùng bộ lọc để thu hẹp danh sách; kiểm các dòng được đánh dấu cần bổ sung.',
      'Bấm nút xuất tương ứng; tệp sẽ phản ánh đúng bộ lọc đang hiển thị.'
    ],
    notes: [
      'File chuẩn cục thuế và chứng từ MISA có cấu trúc khác nhau; hãy chọn đúng mẫu cần nộp hoặc kế toán cần nhận.',
      'Hóa đơn dùng XML dựng từ dữ liệu cổng được ghi rõ; không coi đó là XML gốc đã ký số.'
    ],
    faq: [
      ['Xuất Excel có lấy toàn bộ hóa đơn trong kho không?', 'Không. Ứng dụng xuất theo bộ lọc đang xem để tránh lẫn kỳ hoặc lẫn chiều mua/bán.'],
      ['Có sửa được số liệu hóa đơn trong tab Dữ liệu không?', 'Tab này dùng để xem và đối chiếu. Việc điều chỉnh chứng từ gốc phải thực hiện tại nguồn phát hành hóa đơn.']
    ]
  },
  {
    slug: 'sao-ke-ngan-hang', title: 'Đối chiếu sao kê ngân hàng và công nợ | CNTaxTools',
    h1: 'Đối chiếu sao kê ngân hàng và công nợ',
    desc: 'Nhập sao kê ngân hàng vào CNTaxTools, xem giao dịch nợ/có, đối chiếu gợi ý với hóa đơn, theo dõi công nợ, sổ tiền gửi, sổ quỹ và xuất Excel.',
    keywords: 'sao kê ngân hàng, đối chiếu sao kê, công nợ, sổ tiền gửi, sổ quỹ',
    image: 'sao-ke.png', alt: 'Giao diện sao kê ngân hàng CNTaxTools với danh sách giao dịch và bảng đối chiếu',
    intro: 'Tab Sao kê ngân hàng giúp đưa dòng tiền vào cạnh hóa đơn. Sau khi nhập file sao kê, bạn xem giao dịch, đối chiếu gợi ý với chứng từ và theo dõi công nợ theo từng đối tác.',
    bullets: [
      'Đọc file sao kê và hiển thị giao dịch theo ngày; tiền vào là Nợ, tiền ra là Có.',
      'Gợi ý đối chiếu giao dịch với hóa đơn để giảm thao tác khớp tay.',
      'Xem công nợ phải thu, phải trả và trạng thái thanh toán của đối tác.',
      'Xem sổ tiền gửi, sổ quỹ và xuất báo cáo Excel theo phạm vi đang chọn.'
    ],
    steps: [
      'Chọn MST và kỳ, sau đó nhập file sao kê của tài khoản cần đối chiếu.',
      'Xem các gợi ý khớp hóa đơn; xác nhận hoặc bỏ qua từng gợi ý.',
      'Mở phần công nợ/sổ quỹ để kiểm số dư rồi xuất Excel khi cần bàn giao.'
    ],
    notes: [
      'Gợi ý đối chiếu không thay thế việc kiểm chứng thanh toán; hãy đối chiếu với chứng từ ngân hàng gốc.',
      'Phần xác nhận phân bổ hiện hỗ trợ đồng Việt Nam; với ngoại tệ cần tự kiểm tỷ giá và thời điểm ghi nhận.'
    ],
    faq: [
      ['Có tự động khớp hết giao dịch không?', 'Không. Ứng dụng đưa ra gợi ý để bạn xác nhận; giao dịch thiếu thông tin vẫn phải tự đối chiếu.'],
      ['Có dùng được file sao kê của nhiều tài khoản không?', 'Bạn nhập từng file sao kê và kiểm phạm vi kỳ, tài khoản trước khi gộp vào báo cáo.']
    ]
  },
  {
    slug: 'tra-cuu-mst', title: 'Tra cứu mã số thuế, CCCD và NNT hàng loạt | CNTaxTools',
    h1: 'Tra cứu mã số thuế, CCCD và NNT hàng loạt',
    desc: 'Tra cứu mã số thuế, CCCD và người nộp thuế trong CNTaxTools bằng nhập tay hoặc file Excel. Giữ đúng mã 12 số, số 0 đầu và có nút tra cứu lại khi cổng bận.',
    keywords: 'tra cứu mã số thuế, tra cứu CCCD, tra cứu NNT hàng loạt, tra cứu MST bằng Excel',
    image: 'tra-cuu-mst.png', alt: 'Giao diện tra cứu MST và CCCD CNTaxTools với bảng kết quả hàng loạt',
    intro: 'Tab Tra cứu CCCD/MST/NNT dùng khi bạn có danh sách mã cần kiểm. Nhập từng mã hoặc nạp file Excel, ứng dụng sẽ tra cứu và giữ lại kết quả để bạn xuất tiếp.',
    bullets: [
      'Nhập mã thủ công hoặc nạp tệp .xlsx, .xls, .csv.',
      'Giữ nguyên mã 12 số và chữ số 0 ở đầu — phần mềm bảng tính thường tự cắt các giá trị này.',
      'Tra cứu hàng loạt theo danh sách có sẵn, có nguồn dự phòng khi cổng chính chưa trả kết quả.',
      'Bấm tra cứu lại riêng các mã lỗi thay vì chạy lại toàn bộ danh sách.'
    ],
    steps: [
      'Chọn kiểu tra cứu và dán mã hoặc nạp file danh sách.',
      'Kiểm lại các mã đã chuẩn hóa trước khi bấm tra cứu.',
      'Xem kết quả theo từng dòng; dùng nút tra cứu lại cho mã bị lỗi tạm thời.'
    ],
    notes: [
      'Kết quả tra cứu phụ thuộc dữ liệu và trạng thái của cổng; không coi kết quả là xác nhận pháp lý.',
      'Với tệp Excel, hãy lưu cột mã dạng văn bản để không mất số 0 đầu dòng.'
    ],
    faq: [
      ['Có tra cứu được người nộp thuế không có MST không?', 'Ứng dụng hỗ trợ thêm định danh theo từng luồng tra cứu; hãy thử với mã bạn có và kiểm kết quả trả về.'],
      ['Vì sao một dòng báo lỗi trong khi các dòng khác đã xong?', 'Lỗi có thể do cổng bận hoặc mã không hợp lệ. Dùng nút tra cứu lại cho dòng đó thay vì chạy lại cả danh sách.']
    ]
  },
  {
    slug: 'to-khai-thue', title: 'Tải tờ khai thuế từ DVC và Thuế điện tử | CNTaxTools',
    h1: 'Tải tờ khai thuế từ DVC và Thuế điện tử',
    desc: 'Đăng nhập DVC hoặc Thuế điện tử trong CNTaxTools, tìm hồ sơ theo ngày nộp và tải tờ khai, XML, ZIP, PDF về máy theo từng MST.',
    keywords: 'tải tờ khai thuế, tờ khai điện tử, dịch vụ công thuế, tra cứu hồ sơ thuế, iTaxViewer',
    image: 'to-khai.png', alt: 'Giao diện Tờ khai thuế CNTaxTools với danh sách hồ sơ và ngày nộp',
    intro: 'Tab Tờ Khai Thuế dùng để lấy hồ sơ đã nộp về máy. Bạn đăng nhập cổng DVC hoặc Thuế điện tử bằng tài khoản của mình, sau đó chọn khoảng ngày nộp để tìm và tải hồ sơ.',
    bullets: [
      'Đăng nhập DVC hoặc Thuế điện tử bằng phiên riêng theo từng MST.',
      'Tìm hồ sơ theo ngày nộp — không phải ngày của kỳ kê khai.',
      'Tải XML, ZIP, PDF và các tệp thông báo đi kèm nếu cổng cung cấp.',
      'Xem bản dựng từ XML hoặc mở trong iTaxViewer; đối chiếu nghĩa vụ với kho hóa đơn đã lưu.'
    ],
    steps: [
      'Mở tab Tờ khai thuế và đăng nhập cổng phù hợp với hồ sơ cần lấy.',
      'Chọn “ngày nộp từ / đến” rồi bấm tải và đối chiếu.',
      'Kiểm danh sách hồ sơ tìm được rồi lưu về thư mục dữ liệu của MST.'
    ],
    notes: [
      'Ngày nộp hồ sơ khác với kỳ kê khai; chọn sai khoảng ngày sẽ không thấy hồ sơ cần tìm.',
      'Một số cổng yêu cầu xác nhận hoặc mã kiểm tra; ứng dụng cần bạn hoàn tất bước đó trên cổng.'
    ],
    faq: [
      ['Có thay thế được việc kê khai trên cổng thuế không?', 'Không. CNTaxTools chỉ hỗ trợ tra cứu và tải hồ sơ về máy; việc kê khai và nộp vẫn thực hiện trên cổng chính thức.'],
      ['Có mở được file XML tờ khai không?', 'Ứng dụng hiển thị bản dựng từ XML và có thể mở trong iTaxViewer khi cổng cung cấp tệp phù hợp.']
    ]
  },
  {
    slug: 'cong-cu-ho-tro', title: 'Tải PDF gốc, sổ tay và nhắc việc | CNTaxTools',
    h1: 'Tải PDF gốc, sổ tay và nhắc việc',
    desc: 'Trong tab Công cụ hỗ trợ CNTaxTools: tải PDF gốc từ XML hoặc nhập thông tin hóa đơn, theo dõi từng dòng lỗi; ghi sổ tay và đặt nhắc việc theo MST.',
    keywords: 'tải PDF gốc hóa đơn, tải PDF từ XML, sổ tay kế toán, nhắc việc theo MST',
    image: 'cong-cu-mo-rong.png', alt: 'Giao diện Công cụ hỗ trợ CNTaxTools: tải PDF gốc và sổ tay nhắc việc',
    images: [{ name: 'so-tay.png', alt: 'Giao diện Sổ tay và nhắc việc theo MST trong CNTaxTools' }],
    intro: 'Công cụ hỗ trợ gồm hai phần độc lập: tải bản PDF gốc của hóa đơn và sổ tay ghi chú, nhắc việc theo MST đang chọn. Không cần chọn MST để bắt đầu tải PDF gốc.',
    bullets: [
      'Tải PDF gốc từ XML đã có hoặc từ mã tra cứu do bạn nhập.',
      'Xem trạng thái từng hóa đơn và chỉ thử lại những dòng bị lỗi.',
      'Sổ tay ghi chú theo MST, kèm hạn xử lý và nhắc việc.',
      'Giữ bản tra cứu riêng, không gọi nhầm là PDF gốc nhà cung cấp.'
    ],
    steps: [
      'Chọn Tải PDF gốc, nạp XML hoặc nhập thông tin hóa đơn rồi chọn thư mục lưu.',
      'Theo dõi danh sách từng hóa đơn; bấm thử lại dòng lỗi nếu cổng tạm thời bận.',
      'Sang phần Sổ tay & nhắc việc để ghi chú và đặt hạn theo từng MST.'
    ],
    notes: [
      'PDF gốc chỉ được xác nhận khi tải từ nguồn nhà cung cấp và nội dung khớp hóa đơn.',
      'Bản tra cứu dựng từ dữ liệu cổng là bản thể hiện, không thay thế PDF gốc có chữ ký.'
    ],
    faq: [
      ['Có cần đăng nhập MST để tải PDF gốc không?', 'Không. Luồng tải PDF gốc có thể chạy độc lập; bạn chỉ cần XML hoặc thông tin hóa đơn hợp lệ.'],
      ['Dòng lỗi có tự thử lại mãi không?', 'Không. Bạn chủ động chọn thử lại từng dòng sau khi kiểm thông tin hoặc tình trạng cổng.']
    ]
  },
  {
    slug: 'ung-dung-tich-hop', title: 'Tiện ích Chrome tờ khai hàng loạt | CNTaxTools',
    h1: 'Tiện ích Chrome hỗ trợ tờ khai hàng loạt',
    desc: 'Xem và cài tiện ích Chrome CNTaxTools Tờ khai Hàng loạt, ghím biểu tượng và dùng cùng luồng Tờ khai thuế trong ứng dụng Windows.',
    keywords: 'tiện ích Chrome kế toán, tờ khai hàng loạt, hỗ trợ kê khai, CNTaxTools extension',
    image: 'ung-dung-tich-hop.png', alt: 'Giao diện Ứng dụng tích hợp CNTaxTools với liên kết cài tiện ích Chrome',
    intro: 'Tab Ứng dụng tích hợp hướng dẫn cài tiện ích Chrome đi kèm hệ sinh thái CNTaxTools. Tiện ích là phần mở rộng của trình duyệt, còn luồng Tờ khai thuế trên EXE vẫn dùng để tra cứu và tải từng hồ sơ.',
    bullets: [
      'Xem giới thiệu tiện ích “CNTaxTools Tờ khai Hàng loạt” ngay trong ứng dụng.',
      'Mở liên kết cài đặt trên cửa hàng tiện ích Chrome/Edge.',
      'Ghim biểu tượng tiện ích để dùng nhanh khi làm việc trên cổng thuế.',
      'Giữ nguyên luồng Tờ khai thuế trong EXE khi cần tải hồ sơ về máy.'
    ],
    steps: [
      'Mở tab Ứng dụng tích hợp trong CNTaxTools.',
      'Bấm liên kết cài đặt và hoàn tất bước cài trên trình duyệt.',
      'Ghim biểu tượng rồi quay lại tab Tờ khai thuế khi cần đối chiếu hồ sơ.'
    ],
    notes: [
      'Tiện ích chạy trên trình duyệt; ứng dụng Windows không tự cài hoặc tự bật tiện ích thay bạn.',
      'Kết quả kê khai phụ thuộc cổng thuế và dữ liệu bạn nhập; không coi tiện ích là dịch vụ khai thuế tự động.'
    ],
    faq: [
      ['Có bắt buộc cài tiện ích để dùng CNTaxTools không?', 'Không. Các tab khác của ứng dụng vẫn dùng bình thường; tiện ích chỉ là phần hỗ trợ riêng.'],
      ['Tiện ích có thay tab Tờ khai thuế không?', 'Không. Hai phần dùng cho mục đích khác nhau và có thể dùng riêng lẻ.']
    ]
  },
  {
    slug: 'tong-hop-gtgt', title: 'Tổng hợp thuế GTGT theo kỳ | CNTaxTools',
    h1: 'Tổng hợp thuế GTGT theo kỳ trong CNTaxTools',
    desc: 'Chọn quý và đơn vị tiền để xem tổng tiền mua vào, bán ra, thuế theo từng thuế suất và phần thiếu trong CNTaxTools. Xuất Excel/PDF theo đúng số liệu đang hiển thị.',
    keywords: 'tổng hợp GTGT, đối chiếu thuế GTGT, bảng kê thuế GTGT, tổng hợp mua vào bán ra',
    image: 'thue.png', alt: 'Giao diện Tổng hợp GTGT CNTaxTools theo quý với bảng thuế suất',
    intro: 'Tab Tổng hợp GTGT đọc dữ liệu hóa đơn đã lưu theo tiêu chí ngày lập và trình bày theo quý, theo thuế suất. Đây là bảng tham khảo để kiểm số liệu trước khi đối chiếu với tờ khai.',
    bullets: [
      'Chọn quý và đơn vị tiền tệ cần xem.',
      'Xem tổng tiền mua vào, bán ra, tiền trước thuế và tiền thuế theo từng thuế suất.',
      'Phần chưa đủ dữ liệu được tách riêng để bạn biết cần bổ sung chứng từ nào.',
      'Xuất Excel hoặc PDF đúng với bộ số liệu đang hiển thị.'
    ],
    steps: [
      'Chọn quý cần tổng hợp trong tab Tổng hợp GTGT.',
      'Kiểm các dòng thuế suất và phần thiếu; quay lại tab Dữ liệu nếu cần bổ sung chứng từ.',
      'Bấm xuất Excel hoặc PDF để lưu bảng tổng hợp.'
    ],
    notes: [
      'Bảng tổng hợp không phải tờ khai và không phải số thuế đã chốt với cơ quan thuế.',
      'Số liệu lấy theo ngày lập hóa đơn trong kho đã lưu; hóa đơn chưa tải sẽ không tính vào.'
    ],
    faq: [
      ['Có xuất thẳng tờ khai GTGT từ bảng này không?', 'Không. Đây là bảng tổng hợp để đối chiếu; việc kê khai vẫn thực hiện trên cổng thuế chính thức.'],
      ['Vì sao có phần “thiếu”?', 'Phần thiếu là chứng từ chưa đủ thông tin thuế hoặc chưa có trong kho; cần kiểm lại trước khi dùng số liệu.']
    ]
  }
];

const shortLabels = {
  'tong-quan': 'Tổng quan',
  'tra-cuu-va-tai': 'Tải hóa đơn',
  'du-lieu': 'Dữ liệu',
  'sao-ke-ngan-hang': 'Sao kê & công nợ',
  'tra-cuu-mst': 'Tra cứu MST',
  'to-khai-thue': 'Tờ khai thuế',
  'cong-cu-ho-tro': 'PDF gốc & sổ tay',
  'ung-dung-tich-hop': 'Tiện ích Chrome',
  'tong-hop-gtgt': 'Tổng hợp GTGT'
};

const demos = {
  'tong-quan': { caption: 'Dữ liệu mẫu: 5 công ty trên tab Tổng quan', columns: ['Công ty (mẫu)', 'MST', 'Số HĐ bán', 'Doanh thu'], rows: [['Minh Khang', '0101234567', '4', '8.050.000 ₫'], ['Nam Phát', '0101234568', '3', '6.400.000 ₫'], ['Hoàng Nam', '0101234569', '5', '8.550.000 ₫'], ['Hộ KD Thuỳ Dương', '0101234570', '2', '2.100.000 ₫'], ['Đại Phúc', '0101234571', '4', '10.000.000 ₫']] },
  'tra-cuu-va-tai': { caption: 'Dữ liệu mẫu: 5 công ty trên tab Tra cứu & tải', columns: ['Công ty (mẫu)', 'Kỳ', 'Số HĐ', 'Kết quả'], rows: [['Minh Khang', '01–05/11/2026', '4', 'Đã tải 4'], ['Nam Phát', '01–05/11/2026', '3', 'Đã tải 3'], ['Hoàng Nam', '01–05/11/2026', '5', 'Đã tải 5'], ['Hộ KD Thuỳ Dương', '01–05/11/2026', '2', 'Đã tải 2'], ['Đại Phúc', '01–05/11/2026', '4', '1 chờ cổng']] },
  'du-lieu': { caption: 'Dữ liệu mẫu: 5 công ty trên tab Dữ liệu', columns: ['Công ty (mẫu)', 'Số HĐ gần nhất', 'Ngày', 'Thành tiền'], rows: [['Minh Khang', '0000123', '02/11/2026', '1.250.000 ₫'], ['Nam Phát', '0000201', '03/11/2026', '2.400.000 ₫'], ['Hoàng Nam', '0000310', '04/11/2026', '3.150.000 ₫'], ['Hộ KD Thuỳ Dương', '0000402', '04/11/2026', '2.100.000 ₫'], ['Đại Phúc', '0000511', '05/11/2026', '4.000.000 ₫']] },
  'sao-ke-ngan-hang': { caption: 'Dữ liệu mẫu: 5 công ty trên tab Sao kê ngân hàng', columns: ['Công ty (mẫu)', 'Giao dịch', 'Nợ', 'Có', 'Đối chiếu'], rows: [['Minh Khang', 'FT-MAU-001', '1.250.000 ₫', '—', 'Đã khớp'], ['Nam Phát', 'FT-MAU-002', '2.400.000 ₫', '—', 'Đã khớp'], ['Hoàng Nam', 'FT-MAU-003', '3.150.000 ₫', '—', 'Đã khớp'], ['Hộ KD Thuỳ Dương', 'FT-MAU-004', '2.100.000 ₫', '—', 'Cần kiểm'], ['Đại Phúc', 'FT-MAU-005', '4.000.000 ₫', '55.000 ₫', 'Đã khớp']] },
  'tra-cuu-mst': { caption: 'Dữ liệu mẫu: 5 công ty trên tab Tra cứu MST/CCCD', columns: ['MST (mẫu)', 'Tên công ty', 'Kết quả'], rows: [['0101234567', 'Công ty TNHH Minh Khang', 'Đang hoạt động'], ['0101234568', 'Công ty TNHH Nam Phát', 'Đang hoạt động'], ['0101234569', 'Công ty TNHH Hoàng Nam', 'Đang hoạt động'], ['0101234570', 'Hộ kinh doanh Thuỳ Dương', 'Đang hoạt động'], ['0101234571', 'Công ty TNHH Đại Phúc', 'Đang hoạt động']] },
  'to-khai-thue': { caption: 'Dữ liệu mẫu: 5 công ty trên tab Tờ khai thuế', columns: ['Công ty (mẫu)', 'Mẫu', 'Kỳ', 'Trạng thái'], rows: [['Minh Khang', '01/GTGT', '11/2026', 'Đã tải XML'], ['Nam Phát', '01/GTGT', '11/2026', 'Đã tải PDF'], ['Hoàng Nam', '01/GTGT', '11/2026', 'Đã tải XML'], ['Hộ KD Thuỳ Dương', '01/GTGT', '11/2026', 'Chờ tải'], ['Đại Phúc', '01/GTGT', '11/2026', 'Đã tải XML']] },
  'cong-cu-ho-tro': { caption: 'Dữ liệu mẫu: 5 công ty trên tab Công cụ hỗ trợ', columns: ['Công ty (mẫu)', 'Mã HĐ', 'PDF gốc'], rows: [['Minh Khang', '0000123', 'Đã tải'], ['Nam Phát', '0000201', 'Đã tải'], ['Hoàng Nam', '0000310', 'Đã tải'], ['Hộ KD Thuỳ Dương', '0000402', 'Đã tải'], ['Đại Phúc', '0000511', 'Chưa có']] },
  'ung-dung-tich-hop': { caption: 'Dữ liệu mẫu trên tab Ứng dụng tích hợp', columns: ['Tiện ích', 'Mục đích', 'Trạng thái'], rows: [['CNTaxTools Tờ khai Hàng loạt', 'Hỗ trợ kê khai trên trình duyệt', 'Sẵn sàng cài'], ['Tờ khai thuế trong EXE', 'Tra cứu và tải từng hồ sơ', 'Đang dùng']] },
  'tong-hop-gtgt': { caption: 'Dữ liệu mẫu: 5 công ty trên tab Tổng hợp GTGT', columns: ['Công ty (mẫu)', 'Doanh thu', 'Thuế 8%', 'Thuế 10%'], rows: [['Minh Khang', '8.050.000 ₫', '320.000 ₫', '480.000 ₫'], ['Nam Phát', '6.400.000 ₫', '240.000 ₫', '400.000 ₫'], ['Hoàng Nam', '8.550.000 ₫', '340.000 ₫', '515.000 ₫'], ['Hộ KD Thuỳ Dương', '2.100.000 ₫', '168.000 ₫', '0 ₫'], ['Đại Phúc', '10.000.000 ₫', '400.000 ₫', '600.000 ₫']] }
};
const supports = [
  {
    slug: 'dieu-khoan', title: 'Điều khoản sử dụng CNTaxTools',
    keywords: 'điều khoản sử dụng CNTaxTools, quyền sử dụng phần mềm kế toán, giới hạn trách nhiệm',
    h1: 'Điều khoản sử dụng CNTaxTools',
    desc: 'Điều khoản sử dụng CNTaxTools: phạm vi công cụ hỗ trợ kế toán, quyền dùng hợp pháp, giới hạn trách nhiệm và kênh liên hệ chính thức.',
    intro: 'Các điều khoản này áp dụng cho việc tải và sử dụng ứng dụng CNTaxTools và các trang hướng dẫn trên cntaxtools.com. Việc bạn tải hoặc mở ứng dụng được hiểu là đã đọc và đồng ý với nội dung dưới đây.',
    sections: [
      ['Phạm vi cung cấp', [
        'CNTaxTools là công cụ hỗ trợ xử lý chứng từ và dữ liệu kế toán trên Windows. Ứng dụng không thay thế phần mềm kế toán chuyên dụng, không thay thế phán đoán của người làm nghề và không phải là dịch vụ kê khai thuế.',
        'Ứng dụng được cung cấp miễn phí trong giai đoạn phát triển. Người phát triển có thể cập nhật, thay đổi hoặc ngừng một tính năng khi cần thiết và thông báo qua trang chính thức.'
      ]],
      ['Quyền và giới hạn sử dụng', [
        'Bạn được tải và dùng ứng dụng cho công việc hợp pháp của mình. Không sử dụng công cụ để truy cập trái phép tài khoản, cổng dịch vụ hoặc dữ liệu của tổ chức, cá nhân khác.',
        'Không chỉnh sửa, phân phối lại hoặc nhận trả phí trái phép các tệp phát hành của CNTaxTools. Mọi liên kết tải chính thức chỉ được dẫn từ trang cntaxtools.com hoặc kho phát hành đã công bố.'
      ]],
      ['Giới hạn trách nhiệm', [
        'Kết quả tra cứu, tải chứng từ và đối chiếu phụ thuộc vào cổng nhà cung cấp, tài khoản và dữ liệu bạn nhập. CNTaxTools không cam kết tải được mọi hóa đơn hoặc thay thế kiểm chứng pháp lý.',
        'Bạn tự kiểm tra bản sao lưu dữ liệu và tuân thủ quy định ngành về lưu trữ chứng từ kế toán khi sử dụng ứng dụng.'
      ]],
      ['Liên hệ', [
        'Mọi thắc mắc về điều khoản hoặc báo cáo vấn đề được gửi qua kênh liên hệ chính thức trên website. Chúng tôi phản hồi trong khả năng cho phép của dự án phát triển cộng đồng.'
      ]]
    ]
  },
  {
    slug: 'cau-hoi-thuong-gap', title: 'Câu hỏi thường gặp về CNTaxTools',
    keywords: 'câu hỏi thường gặp CNTaxTools, hỏi đáp phần mềm kế toán, cài đặt CNTaxTools',
    h1: 'Câu hỏi thường gặp về CNTaxTools',
    desc: 'Giải đáp nhanh về CNTaxTools: hệ điều hành, cách tải, phạm vi miễn phí, cổng thuế, tờ khai, sao kê và giới hạn của công cụ hỗ trợ kế toán.',
    intro: 'Tổng hợp các câu hỏi thường gặp trước khi tải và sử dụng CNTaxTools. Để xem thao tác chi tiết từng tab, hãy vào trang hướng dẫn sử dụng hoặc trang tính năng tương ứng.',
    sections: [
      ['Cài đặt và phiên bản', [
        'CNTaxTools là ứng dụng Windows 10/11, đã kiểm trên Windows 64-bit với tệp x86. Chưa kiểm Windows 32-bit thật hoặc ARM64.',
        'Tải EXE từ link chính thức trên cntaxtools.com, mở là dùng. Nếu Windows cảnh báo vì tệp chưa có chữ ký số, hãy kiểm nguồn tải trước khi chọn tiếp tục.'
      ]],
      ['Phạm vi sử dụng', [
        'Ứng dụng hỗ trợ tải hóa đơn, quản lý dữ liệu, đối chiếu sao kê, tra cứu MST/CCCD, tải tờ khai và tổng hợp GTGT. Các thao tác cần cổng thật vẫn phụ thuộc tài khoản và trạng thái dịch vụ.',
        'CNTaxTools là công cụ hỗ trợ, không thay thế phần mềm kế toán hay dịch vụ kê khai chính thức.'
      ]],
      ['Tài liệu và hỗ trợ', [
        'Xem hướng dẫn từng bước trong trang Hướng dẫn sử dụng, có ảnh minh họa cho 13 chủ đề.',
        'Nếu cần trao đổi, dùng kênh liên hệ chính thức trên website hoặc nhóm Zalo công bố tại trang chủ.'
      ]]
    ]
  },
  {
    slug: 'lien-he', title: 'Liên hệ và hỗ trợ CNTaxTools',
    keywords: 'liên hệ CNTaxTools, hỗ trợ kế toán, báo lỗi CNTaxTools, Zalo CNTaxTools',
    h1: 'Liên hệ và hỗ trợ CNTaxTools',
    desc: 'Kênh liên hệ chính thức của CNTaxTools: Zalo, nhóm cộng đồng, Facebook và GitHub. Xem cách báo lỗi, góp ý tính năng và nơi tải bản mới nhất.',
    intro: 'Bạn cần trao đổi về cách dùng, góp ý tính năng hoặc báo lỗi? Hãy dùng một trong các kênh chính thức dưới đây để được hỗ trợ và tránh nhầm kênh không liên quan.',
    sections: [
      ['Kênh chính thức', [
        'Người phát triển: Nguyễn Đạt. Zalo hiển thị: 0395995035 — liên kết chính thức: https://zalo.me/0932155035.',
        'Nhóm cộng đồng CNTaxTools trên Zalo: nơi hỏi đáp, góp ý và nhận thông báo bản mới. Các kênh Facebook, TikTok và GitHub được liên kết từ trang chủ cntaxtools.com.'
      ]],
      ['Nên gửi thông tin gì khi báo lỗi', [
        'Mô tả ngắn thao tác bạn đang làm, phiên bản ứng dụng và hệ điều hành. Với lỗi tải chứng từ, hãy ghi rõ loại hóa đơn và thông báo hiển thị trên màn hình.',
        'Không gửi mật khẩu, mã xác thực, dữ liệu khách hàng hoặc tệp chứa thông tin nhạy cảm qua kênh công khai.'
      ]],
      ['Tải bản mới', [
        'Chỉ tải từ link chính thức trên cntaxtools.com hoặc kho phát hành được liên kết từ đây.',
        `Phiên bản đang cung cấp là v${VERSION}. Sau khi tải, xem hướng dẫn mở ứng dụng trên Windows và các bước kiểm tra nếu bị cảnh báo bảo mật.`
      ]]
    ]
  }
];

function esc(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function navLinks(active) {
  const items = [
    ...features.map(p => [p.slug, p.h1]),
    ...supports.map(p => [p.slug, p.h1])
  ];
  return items.map(([slug, label]) =>
    `<a href="../${slug}/"${slug === active ? ' aria-current="page"' : ''}>${esc(label)}</a>`
  ).join('\n      ');
}
function schema(page) {
  const url = `${ORIGIN}/${page.slug}/`;
  const graph = [
    { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: page.h1, description: page.desc,
      inLanguage: 'vi-VN', isPartOf: { '@type': 'WebSite', '@id': `${ORIGIN}/#website`, url: ORIGIN, name: 'CNTaxTools' },
      breadcrumb: { '@id': `${url}#breadcrumb` } },
    { '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: page.h1, item: url }
    ] }
  ];
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2);
}
function sectionHtml([heading, paragraphs]) {
  return `<section class="fx-section">
      <h2>${esc(heading)}</h2>
      ${paragraphs.map(p => `<p>${esc(p)}</p>`).join('\n      ')}
    </section>`;
}
function topicsHtml(active) {
  return features.map(p => `<a href="${p.slug === active ? '' : '../'}${p.slug}/"${p.slug === active ? ' aria-current="page"' : ''}>${esc(shortLabels[p.slug])}</a>`).join('\n      ');
}
function demoTableHtml(page) {
  const demo = demos[page.slug];
  if (!demo) return '';
  return `<section class="fx-section fx-demo">
      <h2>${esc(demo.caption)}</h2>
      <p>Các con số dưới đây chỉ để minh họa thao tác, không phải dữ liệu của khách hàng.</p>
      <div class="fx-table-wrap"><table>
        <thead><tr>${demo.columns.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>
        <tbody>${demo.rows.map(row => `<tr>${row.map(cell => `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div>
    </section>`;
}
function pageHtml(page) {
  const isFeature = Boolean(page.image);
  const demoImage = isFeature ? `
    <figure class="fx-figure">
      <img src="../assets/img/demo/${page.slug}.png" alt="${esc(page.alt)}" loading="lazy" decoding="async">
      <figcaption>${esc(page.alt)}. Ảnh minh họa từ giao diện CNTaxTools ${VERSION} với dữ liệu thử nghiệm.</figcaption>
    </figure>` : '';
  const extraImages = (page.images || []).map(img => `
    <figure class="fx-figure fx-figure--small">
      <img src="../huong-dan/images/${img.name}" alt="${esc(img.alt)}" loading="lazy" decoding="async">
      <figcaption>${esc(img.alt)}.</figcaption>
    </figure>`).join('');
  const body = isFeature ? `
    <section class="fx-section">
      <h2>Tab này làm được gì?</h2>
      <ul class="fx-list">${page.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
    </section>
    <section class="fx-section">
      <h2>Cách dùng trong ứng dụng</h2>
      <ol class="fx-list">${page.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
    </section>
    <section class="fx-section">
      <h2>Lưu ý trước khi dùng</h2>
      <ul class="fx-list">${page.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
    </section>
    <section class="fx-section">
      <h2>Hỏi đáp nhanh</h2>
      ${page.faq.map(([q, a]) => `<details class="fx-faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n      ')}
    </section>` : page.sections.map(sectionHtml).join('\n    ');
  return `<!doctype html>
<html lang="vi-VN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.desc)}">
<meta name="keywords" content="${esc(page.keywords)}">
<meta name="author" content="CNTaxTools">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="googlebot" content="index, follow">
<meta name="geo.region" content="VN">
<link rel="canonical" href="${ORIGIN}/${page.slug}/">
<link rel="alternate" hreflang="vi-VN" href="${ORIGIN}/${page.slug}/">
<link rel="alternate" hreflang="x-default" href="${ORIGIN}/${page.slug}/">
<link rel="sitemap" type="application/xml" title="Sitemap" href="${ORIGIN}/sitemap.xml">
<meta property="og:type" content="website">
<meta property="og:site_name" content="CNTaxTools">
<meta property="og:locale" content="vi_VN">
<meta property="og:url" content="${ORIGIN}/${page.slug}/">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.desc)}">
<meta property="og:image" content="${ORIGIN}/assets/img/og-cover.png">
<meta property="og:image:alt" content="Giao diện CNTaxTools hỗ trợ kế toán trên Windows">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(page.title)}">
<meta name="twitter:description" content="${esc(page.desc)}">
<meta name="twitter:image" content="${ORIGIN}/assets/img/og-cover.png">
<link rel="icon" type="image/png" sizes="64x64" href="../assets/img/app-icon.png">
<link rel="icon" type="image/svg+xml" href="../assets/img/favicon.svg">
<link rel="stylesheet" href="../assets/css/features.css?v=20261206-ui3">
<script type="application/ld+json">
${schema(page)}
</script>
</head>
<body>
<a class="fx-skip" href="#main">Bỏ qua tới nội dung chính</a>
<header class="fx-head">
  <div class="fx-wrap fx-head__in">
    <a class="fx-brand" href="../"><img src="../assets/img/logo.png" alt="" width="32" height="32"> <b>CNTaxTools</b></a>
    <span class="fx-head__tag">Hướng dẫn tính năng</span>
    <nav class="fx-head__nav" aria-label="Liên kết chính">
      <a href="../huong-dan/">Hướng dẫn</a><a href="../cau-hoi-thuong-gap/">Hỏi đáp</a><a href="../lien-he/">Liên hệ</a>
    </nav>
    <a class="fx-dl" href="${dl}" data-dl>Tải <span data-dl-ver>v${VERSION}</span></a>
  </div>
  <div class="fx-strip">
    <div class="fx-wrap">
      <nav class="fx-strip__list" aria-label="Tính năng chính">
        <a href="../tong-quan/">Tổng quan</a>
        <a href="../tra-cuu-va-tai/">Tải hóa đơn</a>
        <a href="../du-lieu/">Dữ liệu</a>
        <a href="../sao-ke-ngan-hang/">Sao kê</a>
        <a href="../tra-cuu-mst/">Tra cứu MST</a>
        <a href="../to-khai-thue/">Tờ khai</a>
        <a href="../cong-cu-ho-tro/">PDF gốc</a>
        <a href="../tong-hop-gtgt/">GTGT</a>
        <a href="../ung-dung-tich-hop/">Tiện ích</a>
        <a href="../phan-loai-hoa-don/">Phân loại</a>
        <a href="../tai-hoa-don-goc/">Tải PDF</a>
      </nav>
    </div>
  </div>
</header>
<main id="main">
  <div class="fx-wrap">
    <nav class="fx-crumb" aria-label="Đường dẫn"><a href="../">Trang chủ</a><span aria-hidden="true">›</span><span>${esc(page.h1)}</span></nav>
  </div>
  <section class="fx-hero">
    <div class="fx-wrap">
      <p class="fx-eyebrow">${isFeature ? 'Tính năng trên ứng dụng Windows' : 'Thông tin CNTaxTools'}</p>
      <h1>${esc(page.h1)}</h1>
      <p class="fx-lead">${esc(page.intro)}</p>
      <div class="fx-actions">
        <a class="fx-btn fx-btn--primary" href="${dl}" data-dl>Tải ứng dụng <span data-dl-ver>v${VERSION}</span></a>
        <a class="fx-btn" href="../huong-dan/">Xem hướng dẫn sử dụng</a>
        <a class="fx-btn fx-btn--ghost" href="${setup}" data-dl data-dl-kind="setup">Bản cài đặt</a>
      </div>
      <nav class="fx-topics" aria-label="Các tab chức năng">
        ${topicsHtml(page.slug)}
      </nav>
    </div>
  </section>
  <div class="fx-wrap fx-main">
    ${demoImage}${extraImages}
    <div class="fx-body">${body}${demoTableHtml(page)}</div>
    <aside class="fx-related">
      <h2>Xem thêm</h2>
      <nav aria-label="Liên kết liên quan">
        <a href="../huong-dan/">Hướng dẫn sử dụng CNTaxTools</a>
        <a href="../cau-hoi-thuong-gap/">Câu hỏi thường gặp</a>
        <a href="../dieu-khoan/">Điều khoản sử dụng</a>
        <a href="../lien-he/">Liên hệ và hỗ trợ</a>
        <a href="../phan-loai-hoa-don/">Phân loại hóa đơn XML/ZIP</a>
        <a href="../tai-hoa-don-goc/">Tải hóa đơn gốc PDF</a>
      </nav>
    </aside>
  </div>
</main>
<a class="zalo-float" href="https://zalo.me/0932155035" target="_blank" rel="noopener" aria-label="Cần hỗ trợ? Nhắn Zalo" title="Cần hỗ trợ? Nhắn Zalo">
  <span class="zalo-float__ic" aria-hidden="true">Z</span>
  <span class="zalo-float__label">Cần hỗ trợ?</span>
</a>
<footer class="fx-foot">
  <div class="fx-wrap fx-foot__in">
    <span>© 2026 CNTaxTools — Công cụ hỗ trợ kế toán trên Windows.</span>
    <nav aria-label="Liên kết chung">
      <a href="../">Trang chủ</a><a href="../huong-dan/">Hướng dẫn</a><a href="../dieu-khoan/">Điều khoản</a><a href="../lien-he/">Liên hệ</a>
    </nav>
  </div>
</footer>
<script src="../assets/js/latest-download.js?v=20261202-v1918g" defer></script>
</body>
</html>
`;
}

function sitemap() {
  const urls = [
    ['', LASTMOD, 'weekly', '1.0'],
    ['gioithieu/', '2026-12-05', 'monthly', '0.8'],
    ['huong-dan/', '2026-12-02', 'monthly', '0.8'],
    ['phan-loai-hoa-don/', '2026-11-06', 'weekly', '0.9'],
    ['tai-hoa-don-goc/', '2026-11-06', 'weekly', '0.9'],
    ...features.map(p => [p.slug + '/', LASTMOD, 'monthly', '0.8']),
    ...supports.map(p => [p.slug + '/', LASTMOD, 'yearly', '0.5'])
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map(([p, date, freq, priority]) =>
      `  <url>\n    <loc>${ORIGIN}/${p}</loc>\n    <lastmod>${date}</lastmod>\n    <changefreq>${freq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`).join('\n') +
    '\n</urlset>\n';
}

function main() {
  for (const page of [...features, ...supports]) {
    const dir = path.join(root, page.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), pageHtml(page).replace(/^[ \t]+$/gm, ''), 'utf8');
  }
  fs.writeFileSync(path.join(root, 'sitemap.xml'), sitemap(), 'utf8');
  console.log(`Generated ${features.length} feature pages, ${supports.length} support pages and sitemap.xml`);
}
main();
