// Texts of the search bar, side menu and advice chat. `texts` is about this business, `common` is the same on every site.
export const common = {
  fr: { clear: 'Effacer la recherche', results: 'Résultats : {n}', none: 'Aucun résultat pour « {q} ».', close: 'Fermer', notice: 'Réponses écrites par une IA : elle peut se tromper. N’écrivez pas d’informations personnelles.', you: 'Vous', ask: 'Votre question', send: 'Envoyer', waiting: 'Je cherche…', retry: 'Réessayer', restart: 'Nouvelle conversation', write: 'Nous écrire sur WhatsApp', done: 'Ajouté', busy: 'Beaucoup de questions en ce moment. Réessayez dans une minute.', down: 'Le conseil n’est pas disponible pour le moment. Réessayez plus tard ou écrivez-nous.' },
  en: { clear: 'Clear the search', results: 'Results: {n}', none: 'No results for “{q}”.', close: 'Close', notice: 'Answers are written by an AI: it can be wrong. Do not write personal details.', you: 'You', ask: 'Your question', send: 'Send', waiting: 'Looking…', retry: 'Try again', restart: 'New conversation', write: 'Write to us on WhatsApp', done: 'Added', busy: 'Many questions right now. Try again in a minute.', down: 'Advice is not available right now. Try again later or write to us.' },
  ar: { clear: 'مسح البحث', results: 'النتائج: {n}', none: 'لا توجد نتائج عن «{q}».', close: 'إغلاق', notice: 'الأجوبة يكتبها ذكاء اصطناعي وقد يخطئ. لا تكتب معلومات شخصية.', you: 'أنت', ask: 'سؤالك', send: 'إرسال', waiting: 'أبحث…', retry: 'إعادة المحاولة', restart: 'محادثة جديدة', write: 'راسلنا على واتساب', done: 'تمت الإضافة', busy: 'الأسئلة كثيرة الآن. أعد المحاولة بعد دقيقة.', down: 'النصائح غير متاحة الآن. أعد المحاولة لاحقا أو راسلنا.' },
}

export const texts = {
  fr: {
    menu: 'Menu', search: 'Chercher un produit', searchHint: 'Téléphone, chargeur, coque…', noneTip: 'Essayez « chargeur » ou « coque », ou demandez conseil.',
    button: 'Besoin d’un conseil ?', title: 'Conseil Electrotech', start: 'Dites-nous ce que vous cherchez, votre téléphone et votre budget.',
    ideas: ['Que faut-il pour protéger mon Nova 5 ?', 'Quel téléphone à moins de 1500 DH ?', 'Un PC portable pour mes études'],
    refused: '', phoneStep: 'Votre téléphone', contact: 'Nous trouver',
  },
  en: {
    menu: 'Menu', search: 'Search for a product', searchHint: 'Phone, charger, case…', noneTip: 'Try “charger” or “case”, or ask for advice.',
    button: 'Need advice?', title: 'Electrotech advice', start: 'Tell us what you need, which phone you have and your budget.',
    ideas: ['What do I need to protect my Nova 5?', 'Which phone costs less than 1500 DH?', 'A laptop for my studies'],
    refused: '', phoneStep: 'Your phone', contact: 'Find us',
  },
  ar: {
    menu: 'القائمة', search: 'ابحث عن منتج', searchHint: 'هاتف، شاحن، غلاف…', noneTip: 'جرب «شاحن» أو «غلاف»، أو اطلب نصيحة.',
    button: 'تحتاج نصيحة؟', title: 'نصائح Electrotech', start: 'أخبرنا بما تبحث عنه وبهاتفك وميزانيتك.',
    ideas: ['ماذا أحتاج لحماية هاتفي Nova 5؟', 'أي هاتف بأقل من 1500 درهم؟', 'حاسوب محمول للدراسة'],
    refused: '', phoneStep: 'هاتفك', contact: 'أين تجدوننا',
  },
}
