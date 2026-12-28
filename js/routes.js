// Адреса страниц. В MODX-сборке они приходят из window.ROUTES
const routes = {
    solution: './solution.html',
    notFound: '404.html',
    ...window.ROUTES
};

export const notFoundUrl = routes.notFound;

export function solutionUrl(id) {
    const url = new URL(routes.solution, document.baseURI);
    // Не «id»: этот параметр занят самим MODX в адресах вида index.php?id=5
    url.searchParams.set('solution', id);
    return url.href;
}
