import * as React from 'react';
import * as JSX from 'react/jsx-runtime';
import * as DOM from 'react-dom';
import * as Client from 'react-dom/client';
import * as Lucide from 'lucide-react';
import * as RHF from 'react-hook-form';
import * as Zod from 'zod';
import * as ZodResolver from '@hookform/resolvers/zod';
import * as AxiosNS from 'axios';
import * as Query from '@tanstack/react-query';
// No playground não há XMLHttpRequest para a rede simulada: o Axios usa fetch.
AxiosNS.default.defaults.adapter = 'fetch';
const mod = ns => Object.assign({ __esModule: true }, ns);
window.__RT = { 'react': mod(React), 'react/jsx-runtime': mod(JSX), 'react/jsx-dev-runtime': mod(JSX), 'react-dom': mod(DOM), 'react-dom/client': mod(Client), 'lucide-react': mod(Lucide), 'react-hook-form': mod(RHF), 'zod': mod(Zod), '@hookform/resolvers/zod': mod(ZodResolver), 'axios': mod(AxiosNS), '@tanstack/react-query': mod(Query) };
