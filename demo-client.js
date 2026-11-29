/**
 * Cliente de Demonstração compatível com a interface do Supabase JS v2
 * para o sistema Camila Nail Studio — Agenda Digital.
 * Persiste serviços, slots, agendamentos e sessão no navegador (localStorage/sessionStorage).
 */
(function (global) {
    'use strict';

    const STORAGE_KEY = 'camilanail_demo_db_v1';
    const SESSION_KEY = 'camilanail_demo_session_v1';
    const DEMO_ADMIN_USER = 'admin';
    const DEMO_ADMIN_PASS = 'demo1234';

    function formatLocalDate(date) {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    function addDays(baseDate, offset) {
        return new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + offset, 12, 0, 0, 0);
    }

    function generateId(prefix) {
        return `${prefix}-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`;
    }

    function buildSeedData() {
        const now = new Date();
        const todayStr = formatLocalDate(now);
        const tomorrowStr = formatLocalDate(addDays(now, 1));
        const yesterdayStr = formatLocalDate(addDays(now, -1));
        const twoDaysAgoStr = formatLocalDate(addDays(now, -2));

        const services = [
            {
                id: 'srv-gel-01',
                name: 'Alongamento em Gel',
                duration_minutes: 120,
                price: 160.00
            },
            {
                id: 'srv-blind-02',
                name: 'Blindagem de Unhas',
                duration_minutes: 60,
                price: 85.00
            },
            {
                id: 'srv-esmalt-03',
                name: 'Esmaltação em Gel',
                duration_minutes: 60,
                price: 70.00
            },
            {
                id: 'srv-manut-04',
                name: 'Manutenção de Alongamento',
                duration_minutes: 120,
                price: 110.00
            },
            {
                id: 'srv-art-05',
                name: 'Nail Art Especial',
                duration_minutes: 60,
                price: 55.00
            }
        ];

        // Gera slots de 09:00 às 18:00 para hoje e os próximos 7 dias
        const slots = [];
        for (let dayOffset = 0; dayOffset <= 7; dayOffset++) {
            const dateStr = formatLocalDate(addDays(now, dayOffset));
            for (let hour = 9; hour <= 18; hour++) {
                const timeStr = `${String(hour).padStart(2, '0')}:00:00`;
                let status = 'available';

                // Ocupa os horários dos agendamentos de demonstração de hoje e amanhã
                if (dateStr === todayStr && (timeStr === '10:00:00' || timeStr === '11:00:00' || timeStr === '15:00:00')) {
                    status = 'occupied';
                }
                if (dateStr === tomorrowStr && timeStr === '14:00:00') {
                    status = 'occupied';
                }

                slots.push({
                    id: `slt-${dateStr}-${hour}`,
                    date: dateStr,
                    time: timeStr,
                    status
                });
            }
        }

        const appointments = [
            {
                id: 'app-nail-01',
                service_id: 'srv-gel-01',
                service_name: 'Alongamento em Gel',
                appointment_date: todayStr,
                appointment_time: '10:00:00',
                client_name: 'Amanda Martins',
                client_phone: '(11) 99111-2233',
                status: 'Agendado',
                price: 160.00
            },
            {
                id: 'app-nail-02',
                service_id: 'srv-esmalt-03',
                service_name: 'Esmaltação em Gel',
                appointment_date: todayStr,
                appointment_time: '15:00:00',
                client_name: 'Patrícia Souza',
                client_phone: '(11) 98222-3344',
                status: 'Agendado',
                price: 70.00
            },
            {
                id: 'app-nail-03',
                service_id: 'srv-blind-02',
                service_name: 'Blindagem de Unhas',
                appointment_date: tomorrowStr,
                appointment_time: '14:00:00',
                client_name: 'Bianca Rocha',
                client_phone: '(11) 97333-4455',
                status: 'Agendado',
                price: 85.00
            },
            {
                id: 'app-nail-04',
                service_id: 'srv-art-05',
                service_name: 'Nail Art Especial',
                appointment_date: todayStr,
                appointment_time: '09:00:00',
                client_name: 'Renata Lima',
                client_phone: '(11) 96444-5566',
                status: 'Concluído',
                price: 55.00
            },
            {
                id: 'app-nail-05',
                service_id: 'srv-manut-04',
                service_name: 'Manutenção de Alongamento',
                appointment_date: yesterdayStr,
                appointment_time: '13:00:00',
                client_name: 'Sofia Nogueira',
                client_phone: '(11) 95555-6677',
                status: 'Concluído',
                price: 110.00
            },
            {
                id: 'app-nail-06',
                service_id: 'srv-gel-01',
                service_name: 'Alongamento em Gel',
                appointment_date: twoDaysAgoStr,
                appointment_time: '16:00:00',
                client_name: 'Vanessa Teixeira',
                client_phone: '(11) 94666-7788',
                status: 'Cancelado',
                price: 160.00
            }
        ];

        return { services, slots, appointments };
    }

    function loadDB() {
        try {
            const raw = global.localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                const seed = buildSeedData();
                saveDB(seed);
                return seed;
            }
            const parsed = JSON.parse(raw);
            if (!parsed || !Array.isArray(parsed.services)) {
                const seed = buildSeedData();
                saveDB(seed);
                return seed;
            }
            return parsed;
        } catch (err) {
            console.warn('Erro ao ler localStorage no modo demo, usando dados iniciais:', err);
            return buildSeedData();
        }
    }

    function saveDB(db) {
        try {
            global.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
        } catch (err) {
            console.warn('Não foi possível salvar no localStorage:', err);
        }
    }

    function resetDemoDB() {
        const seed = buildSeedData();
        saveDB(seed);
        return seed;
    }

    class DemoQueryBuilder {
        constructor(table) {
            this.table = table;
            this.action = 'select';
            this.selectCols = '*';
            this.payload = null;
            this.filters = [];
            this.orders = [];
            this.expectSingle = false;
        }

        select(cols = '*') {
            if (this.action === 'select') {
                this.selectCols = cols;
            }
            return this;
        }

        insert(rows) {
            this.action = 'insert';
            this.payload = Array.isArray(rows) ? rows : [rows];
            return this;
        }

        update(changes) {
            this.action = 'update';
            this.payload = changes;
            return this;
        }

        delete() {
            this.action = 'delete';
            return this;
        }

        upsert(rows) {
            this.action = 'upsert';
            this.payload = Array.isArray(rows) ? rows : [rows];
            return this;
        }

        eq(col, val) {
            this.filters.push((row) => String(row[col]) === String(val));
            return this;
        }

        match(obj) {
            Object.entries(obj || {}).forEach(([col, val]) => {
                this.eq(col, val);
            });
            return this;
        }

        in(col, values) {
            const set = new Set((values || []).map(String));
            this.filters.push((row) => set.has(String(row[col])));
            return this;
        }

        order(col, opts = { ascending: true }) {
            this.orders.push({ col, ascending: opts && opts.ascending !== false });
            return this;
        }

        single() {
            this.expectSingle = true;
            return this;
        }

        _applyFilters(rows) {
            return rows.filter((row) => this.filters.every((fn) => fn(row)));
        }

        _hydrateRow(row, db) {
            const copy = { ...row };
            if (this.table === 'appointments' && typeof this.selectCols === 'string' && this.selectCols.includes('services')) {
                const srv = db.services.find((s) => String(s.id) === String(row.service_id)) || null;
                copy.services = srv ? { ...srv } : null;
            }
            return copy;
        }

        async _execute() {
            const db = loadDB();
            const tableRows = db[this.table] || [];

            if (this.action === 'select') {
                let matched = this._applyFilters(tableRows).map((r) => this._hydrateRow(r, db));
                if (this.orders.length > 0) {
                    matched.sort((a, b) => {
                        for (const { col, ascending } of this.orders) {
                            const va = a[col] ?? '';
                            const vb = b[col] ?? '';
                            if (va < vb) return ascending ? -1 : 1;
                            if (va > vb) return ascending ? 1 : -1;
                        }
                        return 0;
                    });
                }

                if (this.expectSingle) {
                    if (matched.length === 0) {
                        return { data: null, error: { code: 'PGRST116', message: 'Registro não encontrado.' } };
                    }
                    return { data: matched[0], error: null };
                }

                return { data: matched, error: null };
            }

            if (this.action === 'insert') {
                if (this.table === 'slots') {
                    for (const item of this.payload) {
                        const exists = tableRows.some((r) => r.date === item.date && r.time === item.time);
                        if (exists) {
                            return { data: null, error: { message: 'Horário já cadastrado para esta data.' } };
                        }
                    }
                }
                const prefix = this.table.slice(0, 3);
                const inserted = this.payload.map((item) => ({
                    id: item.id || generateId(prefix),
                    ...item
                }));
                db[this.table] = [...tableRows, ...inserted];
                saveDB(db);
                return { data: inserted, error: null };
            }

            if (this.action === 'upsert') {
                const current = [...tableRows];
                for (const item of this.payload) {
                    const idx = this.table === 'slots'
                        ? current.findIndex((r) => r.date === item.date && r.time === item.time)
                        : current.findIndex((r) => String(r.id) === String(item.id));
                    if (idx < 0) {
                        current.push({ id: item.id || generateId(this.table.slice(0, 3)), ...item });
                    }
                }
                db[this.table] = current;
                saveDB(db);
                return { data: this.payload, error: null };
            }

            if (this.action === 'update') {
                const updated = [];
                db[this.table] = tableRows.map((row) => {
                    if (this.filters.every((fn) => fn(row))) {
                        const next = { ...row, ...this.payload };
                        updated.push(next);
                        return next;
                    }
                    return row;
                });
                saveDB(db);
                return { data: updated, error: null };
            }

            if (this.action === 'delete') {
                const remaining = [];
                const deleted = [];
                for (const row of tableRows) {
                    if (this.filters.every((fn) => fn(row))) {
                        deleted.push(row);
                    } else {
                        remaining.push(row);
                    }
                }
                db[this.table] = remaining;
                saveDB(db);
                return { data: deleted, error: null };
            }

            return { data: null, error: { message: 'Operação não suportada no modo demonstração.' } };
        }

        then(resolve, reject) {
            return this._execute().then(resolve, reject);
        }
    }

    function createDemoSupabaseClient() {
        loadDB();

        const auth = {
            async getSession() {
                try {
                    const raw = global.sessionStorage.getItem(SESSION_KEY);
                    return { data: { session: raw ? JSON.parse(raw) : null }, error: null };
                } catch {
                    return { data: { session: null }, error: null };
                }
            },

            async signInWithPassword({ email, password }) {
                if (password === DEMO_ADMIN_PASS && (email === 'admin@camilanail.demo' || email === DEMO_ADMIN_USER)) {
                    const session = {
                        access_token: 'demo-session-token',
                        user: { id: 'demo-admin-01', email: 'admin@camilanail.demo' }
                    };
                    global.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
                    return { data: { session, user: session.user }, error: null };
                }
                return {
                    data: { session: null, user: null },
                    error: { message: 'Usuário ou senha inválidos para o modo demonstração.' }
                };
            },

            async signOut() {
                global.sessionStorage.removeItem(SESSION_KEY);
                return { error: null };
            }
        };

        return {
            isDemo: true,
            auth,
            from(table) {
                return new DemoQueryBuilder(table);
            }
        };
    }

    global.createDemoSupabaseClient = createDemoSupabaseClient;
    global.resetCamilaNailDemoData = resetDemoDB;
    global.CAMILA_NAIL_DEMO_CREDENTIALS = {
        username: DEMO_ADMIN_USER,
        password: DEMO_ADMIN_PASS
    };
})(window);
