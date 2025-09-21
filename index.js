const fs = require('fs');
const path = require('path');

const targetNames = [
    'Михайло Альбертович Федоров'
];

// Функція для створення всіх можливих варіантів порядку ПІБ
function generateNameVariants(fullName) {
    const parts = fullName.trim().split(/\s+/);
    if (parts.length !== 3) return [fullName];

    const [first, second, third] = parts;

    // Всі можливі перестановки трьох частин імені
    return [
        `${first} ${second} ${third}`,     // Прізвище Ім'я По батькові
        `${first} ${third} ${second}`,     // Прізвище По батькові Ім'я
        `${second} ${first} ${third}`,     // Ім'я Прізвище По батькові
        `${second} ${third} ${first}`,     // Ім'я По батькові Прізвище
        `${third} ${first} ${second}`,     // По батькові Прізвище Ім'я
        `${third} ${second} ${first}`      // По батькові Ім'я Прізвище
    ];
}

// Функція для нормалізації тексту (прибирає зайві пробіли, приводить до нижнього регістру)
function normalizeText(text) {
    return text.trim().toLowerCase().replace(/\s+/g, ' ');
}

// Функція для пошуку імен у CSV файлі
function searchNamesInCSV(filePath) {
    try {
        console.log(`🔍 Читаю файл: ${filePath}`);

        // Перевіряємо існування файлу
        if (!fs.existsSync(filePath)) {
            console.error(`❌ Файл не знайдено: ${filePath}`);
            return;
        }

        // Читаємо файл
        const fileContent = fs.readFileSync(filePath, 'utf8');

        console.log(`📄 Розмір файлу: ${(fileContent.length / 1024 / 1024).toFixed(2)} МБ`);
        console.log(`📝 Починаю пошук ${targetNames.length} імен...`);

        const foundNames = [];
        const foundLines = [];

        // Створюємо всі можливі варіанти порядку для кожного імені
        const allNameVariants = [];
        targetNames.forEach(name => {
            const variants = generateNameVariants(name);
            variants.forEach(variant => {
                allNameVariants.push({
                    original: name,
                    variant: variant,
                    normalized: normalizeText(variant)
                });
            });
        });

        console.log(`🔄 Створено ${allNameVariants.length} варіантів імен для пошуку`);

        // Розбиваємо файл на рядки
        const lines = fileContent.split('\n');
        console.log(`📊 Всього рядків у файлі: ${lines.length}`);

        // Шукаємо кожен варіант імені в кожному рядку
        lines.forEach((line, lineIndex) => {
            const normalizedLine = normalizeText(line);

            allNameVariants.forEach(nameObj => {
                if (normalizedLine.includes(nameObj.normalized)) {
                    foundNames.push(nameObj.original);
                    foundLines.push({
                        name: nameObj.original,
                        foundVariant: nameObj.variant,
                        lineNumber: lineIndex + 1,
                        content: line.trim()
                    });
                    console.log(`✅ Знайдено: ${nameObj.original} (як "${nameObj.variant}") у рядку ${lineIndex + 1}`);
                }
            });
        });

        // Виводимо результати
        console.log('\n' + '='.repeat(60));
        console.log('📋 РЕЗУЛЬТАТИ ПОШУКУ');
        console.log('='.repeat(60));

        if (foundNames.length > 0) {
            console.log(`\n🎯 Знайдено ${foundNames.length} збігів:`);

            // Прибираємо дублікати
            const uniqueFoundNames = [...new Set(foundNames)];
            uniqueFoundNames.forEach((name, index) => {
                console.log(`${index + 1}. ${name}`);
            });

            console.log('\n📄 Детальна інформація:');
            foundLines.forEach((item, index) => {
                console.log(`\n${index + 1}. ${item.name}`);
                console.log(`   Знайдено як: ${item.foundVariant}`);
                console.log(`   Рядок: ${item.lineNumber}`);
                console.log(`   Зміст: ${item.content.substring(0, 200)}${item.content.length > 200 ? '...' : ''}`);
            });

            // Зберігаємо результати у файл
            const resultsFile = 'search_results.txt';
            let resultsContent = `Результати пошуку у файлі: ${filePath}\n`;
            resultsContent += `Дата пошуку: ${new Date().toLocaleString()}\n\n`;
            resultsContent += `Знайдено ${foundNames.length} збігів:\n\n`;

            foundLines.forEach((item, index) => {
                resultsContent += `${index + 1}. ${item.name}\n`;
                resultsContent += `   Знайдено як: ${item.foundVariant}\n`;
                resultsContent += `   Рядок: ${item.lineNumber}\n`;
                resultsContent += `   Зміст: ${item.content}\n\n`;
            });

            fs.writeFileSync(resultsFile, resultsContent, 'utf8');
            console.log(`\n💾 Результати збережено у файл: ${resultsFile}`);

        } else {
            console.log('\n❌ Жодного імені не знайдено');
        }

        console.log('\n✨ Пошук завершено!');

    } catch (error) {
        console.error('❌ Помилка при читанні файлу:', error.message);
    }
}

// Основна функція
function main() {
    const csvFilePath = './diia_citizen_db_2025.csv';

    console.log('🚀 Запуск пошуку імен у CSV файлі');
    console.log('==================================');

    searchNamesInCSV(csvFilePath);
}

// Запускаємо скрипт
main();