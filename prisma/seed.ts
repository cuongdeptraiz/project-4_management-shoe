import { prisma } from '../utils/prisma';
import * as bcrypt from 'bcryptjs';

async function main() {
    console.log('Starting seed...');

    // Xóa hết data cũ
    console.log('Deleting old data...');
    await prisma.message.deleteMany({});
    await prisma.orderItem.deleteMany({});
    await prisma.order.deleteMany({});
    await prisma.cartItem.deleteMany({});
    await prisma.cart.deleteMany({});
    await prisma.productVariant.deleteMany({});
    await prisma.product.deleteMany({});
    await prisma.category.deleteMany({});
    await prisma.user.deleteMany({});
    console.log('Deleted all old data');

    // Tạo Admin User
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.create({
        data: {
            email: 'admin@bangiay.com',
            password: adminPassword,
            name: 'Admin User',
            role: 'ADMIN',
        },
    });
    console.log('Created admin user:', admin.email);

    // Tạo Test User
    const userPassword = await bcrypt.hash('user123', 10);
    const user = await prisma.user.create({
        data: {
            email: 'user@test.com',
            password: userPassword,
            name: 'Test User',
            role: 'USER',
        },
    });
    console.log('Created test user:', user.email);

    // Tạo Categories
    const categories = await Promise.all([
        prisma.category.create({
            data: {
                name: 'Sneakers',
                slug: 'sneakers',
                description: 'Giày thể thao cao cấp',
            },
        }),
        prisma.category.create({
            data: {
                name: 'Running Shoes',
                slug: 'running',
                description: 'Giày chạy bộ chuyên nghiệp',
            },
        }),
        prisma.category.create({
            data: {
                name: 'Casual Shoes',
                slug: 'casual',
                description: 'Giày thường ngày',
            },
        }),
        prisma.category.create({
            data: {
                name: 'Formal Shoes',
                slug: 'formal',
                description: 'Giày công sở',
            },
        }),
        prisma.category.create({
            data: {
                name: 'Basketball Shoes',
                slug: 'basketball',
                description: 'Giày bóng rổ',
            },
        }),
    ]);
    console.log('Created categories');

    // Dữ liệu mẫu cho sản phẩm
    const brands = [
        'Nike',
        'Adidas',
        'Puma',
        'New Balance',
        'Converse',
        'Vans',
        'Reebok',
        'Under Armour',
        'ASICS',
        'Skechers',
    ];
    const styles = ['Air Max', 'Boost', 'Running', 'Classic', 'Pro', 'Elite', 'Sport', 'Flex', 'Zoom', 'React'];
    const colors = ['Đen', 'Trắng', 'Xanh Navy', 'Xanh Dương', 'Đỏ', 'Xám', 'Nâu', 'Hồng', 'Vàng', 'Tím'];
    const sizes = ['38', '39', '40', '41', '42', '43'];

    const activities = [
        'chạy bộ chuyên nghiệp',
        'tập gym và cardio',
        'đi làm văn phòng hàng ngày',
        'dạo phố cuối tuần',
        'tham gia các sự kiện thể thao',
        'phối đồ phong cách streetstyle',
        'di chuyển đường dài',
        'tập luyện cường độ cao',
    ];

    const features = [
        'công nghệ đệm khí đàn hồi',
        'chất liệu vải dệt Primeknit thoáng khí',
        'đế cao su chống trượt tuyệt đối',
        'trọng lượng siêu nhẹ giúp di chuyển linh hoạt',
        'hệ thống hỗ trợ gót chân tối ưu',
        'thiết kế ôm sát chuyển động tự nhiên',
    ];

    const vibes = [
        'năng động và mạnh mẽ',
        'tối giản nhưng tinh tế',
        'sang trọng và đẳng cấp',
        'trẻ trung hiện đại',
        'mang hơi hướng cổ điển (retro)',
        'phá cách và ấn tượng',
    ];

    const materials = [
        'da thuộc cao cấp',
        'vải mesh thoáng khí',
        'vải canvas bền bỉ',
        'da lộn sang trọng',
        'vật liệu tái chế thân thiện môi trường',
    ];

    // URL hình ảnh giày thật từ Unsplash
    const shoeImages = [
        [
            'https://images.unsplash.com/photo-1542291026-7eec264c27ff',
            'https://images.unsplash.com/photo-1549298916-b41d501d3772',
            'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111',
        ],
        [
            'https://images.unsplash.com/photo-1460353581641-37baddab0fa2',
            'https://images.unsplash.com/photo-1608231387042-66d1773070a5',
            'https://images.unsplash.com/photo-1491553895911-0055eca6402d',
        ],
        [
            'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a',
            'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb',
            'https://images.unsplash.com/photo-1529810313688-44ea1c2d81d3',
        ],
        [
            'https://images.unsplash.com/photo-1552346154-21d32810aba3',
            'https://images.unsplash.com/photo-1605348532760-6753d2c43329',
            'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa',
        ],
        [
            'https://images.unsplash.com/photo-1584735175315-9d5df23860e6',
            'https://images.unsplash.com/photo-1603808033192-082d6919d3e1',
            'https://images.unsplash.com/photo-1514989940723-e8e51635b782',
        ],
        [
            'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2',
            'https://images.unsplash.com/photo-1612902376001-6d0f72c81ed6',
            'https://images.unsplash.com/photo-1626379801473-7a468e7de1fa',
        ],
        [
            'https://images.unsplash.com/photo-1597045566677-8cf032ed6634',
            'https://images.unsplash.com/photo-1600269452121-4f2416e55c28',
            'https://images.unsplash.com/photo-1533867617858-e7b97e060509',
        ],
        [
            'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77',
            'https://images.unsplash.com/photo-1554735490-5974588f7527',
            'https://images.unsplash.com/photo-1543508282-6319a3e2621f',
        ],
        [
            'https://images.unsplash.com/photo-1539185441755-769473a23570',
            'https://images.unsplash.com/photo-1560769629-975ec94e6a86',
            'https://images.unsplash.com/photo-1574680096145-d05b474e2155',
        ],
        [
            'https://images.unsplash.com/photo-1512374382149-233c42b6a83b',
            'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb',
            'https://images.unsplash.com/photo-1499013819532-e4ff41b00669',
        ],
    ];

    function generateRichDescription(brand: string, style: string, index: number) {
        const activity = activities[Math.floor(Math.random() * activities.length)];
        const feature = features[Math.floor(Math.random() * features.length)];
        const vibe = vibes[Math.floor(Math.random() * vibes.length)];
        const material = materials[Math.floor(Math.random() * materials.length)];

        const templates = [
            `Mẫu ${brand} ${style} (Series #${index}) là sự lựa chọn hoàn hảo cho việc ${activity}. Sản phẩm sử dụng ${material} kết hợp cùng ${feature}, mang lại cảm giác ${vibe} cho người sử dụng.`,
            `Nếu bạn đang tìm kiếm một đôi giày để ${activity}, thì ${brand} ${style} chính là câu trả lời. Với ${feature} và phong cách ${vibe}, đôi giày này không chỉ bền bỉ mà còn giúp bạn tự tin hơn.`,
            `Sở hữu thiết kế ${vibe}, dòng ${brand} ${style} nổi bật với ${material}. Đây là dòng sản phẩm chuyên dụng cho ${activity}, đặc biệt tối ưu nhờ ${feature}.`,
        ];

        return templates[Math.floor(Math.random() * templates.length)];
    }

    // Tạo 100 sản phẩm với 3 biến thể mỗi sản phẩm
    console.log('Creating 100 products...');
    for (let i = 1; i <= 100; i++) {
        const brand = brands[Math.floor(Math.random() * brands.length)];
        const style = styles[Math.floor(Math.random() * styles.length)];
        const categoryIndex = Math.floor(Math.random() * categories.length);
        const basePrice = Math.floor(Math.random() * 3000000) + 1000000; // 1-4 triệu
        const imageSet = shoeImages[i % shoeImages.length];

        // Chọn 3 cặp size+color unique cho variant
        const selectedSize1 = sizes[i % sizes.length];
        const selectedSize2 = sizes[(i + 1) % sizes.length];
        const selectedSize3 = sizes[(i + 2) % sizes.length];
        const selectedColor1 = colors[i % colors.length];
        const selectedColor2 = colors[(i + 3) % colors.length];
        const selectedColor3 = colors[(i + 5) % colors.length];

        await prisma.product.create({
            data: {
                name: `${brand} ${style} ${i}`,
                description: generateRichDescription(brand, style, i),
                images: JSON.stringify(imageSet),
                categoryId: categories[categoryIndex].id,
                variants: {
                    create: [
                        {
                            size: selectedSize1,
                            color: selectedColor1,
                            price: basePrice,
                            stock: Math.floor(Math.random() * 50) + 10,
                        },
                        {
                            size: selectedSize2,
                            color: selectedColor2,
                            price: basePrice + 100000,
                            stock: Math.floor(Math.random() * 50) + 10,
                        },
                        {
                            size: selectedSize3,
                            color: selectedColor3,
                            price: basePrice + 200000,
                            stock: Math.floor(Math.random() * 50) + 10,
                        },
                    ],
                },
            },
        });

        if (i % 10 === 0) {
            console.log(`Created ${i}/100 products...`);
        }
    }
    console.log('Created 100 products with 3 variants each');

    // Tạo Cart cho user
    const cart = await prisma.cart.create({
        data: {
            userId: user.id,
        },
    });
    console.log('Created cart for test user');

    console.log('Seed completed successfully!');
}

main()
    .catch((e) => {
        console.error('Seed error:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
