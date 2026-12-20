import * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "./prismaNamespace.js";
export type LogOptions<ClientOptions extends Prisma.PrismaClientOptions> = 'log' extends keyof ClientOptions ? ClientOptions['log'] extends Array<Prisma.LogLevel | Prisma.LogDefinition> ? Prisma.GetEvents<ClientOptions['log']> : never : never;
export interface PrismaClientConstructor {
    new <Options extends Prisma.PrismaClientOptions = Prisma.PrismaClientOptions, LogOpts extends LogOptions<Options> = LogOptions<Options>, OmitOpts extends Prisma.PrismaClientOptions['omit'] = Options extends {
        omit: infer U;
    } ? U : Prisma.PrismaClientOptions['omit'], ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs>(options: Prisma.PrismaClientConstructorArgs<Options>): PrismaClient<LogOpts, OmitOpts, ExtArgs>;
}
export interface PrismaClient<in LogOpts extends Prisma.LogLevel = never, in out OmitOpts extends Prisma.PrismaClientOptions['omit'] = Prisma.PrismaClientOptions['omit'], in out ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['other'];
    };
    $on<V extends LogOpts>(eventType: V, callback: (event: V extends 'query' ? Prisma.QueryEvent : Prisma.LogEvent) => void): PrismaClient;
    $connect(): runtime.Types.Utils.JsPromise<void>;
    $disconnect(): runtime.Types.Utils.JsPromise<void>;
    $executeRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<number>;
    $executeRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<number>;
    $queryRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<T>;
    $queryRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<T>;
    $transaction<P extends Prisma.PrismaPromise<any>[]>(arg: [...P], options?: {
        maxWait?: number;
        timeout?: number;
        isolationLevel?: Prisma.TransactionIsolationLevel;
    }): runtime.Types.Utils.JsPromise<runtime.Types.Utils.UnwrapTuple<P>>;
    $transaction<R>(fn: (prisma: Omit<PrismaClient, runtime.ITXClientDenyList>) => runtime.Types.Utils.JsPromise<R>, options?: {
        maxWait?: number;
        timeout?: number;
        isolationLevel?: Prisma.TransactionIsolationLevel;
    }): runtime.Types.Utils.JsPromise<R>;
    $extends: runtime.Types.Extensions.ExtendsHook<"extends", Prisma.TypeMapCb<OmitOpts>, ExtArgs, runtime.Types.Utils.Call<Prisma.TypeMapCb<OmitOpts>, {
        extArgs: ExtArgs;
    }>>;
    get xData(): Prisma.XDataDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get xUtilisateurs(): Prisma.XUtilisateursDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get xHistoriques(): Prisma.XHistoriquesDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get xLocalisations(): Prisma.XLocalisationsDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get xMails(): Prisma.XMailsDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get xTachesDeFond(): Prisma.XTachesDeFondDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get adresses(): Prisma.AdressesDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get membres(): Prisma.MembresDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get infoBancaire(): Prisma.InfoBancaireDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get participations(): Prisma.ParticipationsDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get activites(): Prisma.ActivitesDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get factures(): Prisma.FacturesDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get reglements(): Prisma.ReglementsDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get lignesFacture(): Prisma.LignesFactureDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get caisse(): Prisma.CaisseDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get donateurs(): Prisma.DonateursDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get cA(): Prisma.CADelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get cA_Membres(): Prisma.CA_MembresDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get documentation(): Prisma.DocumentationDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get documents(): Prisma.DocumentsDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get contacts(): Prisma.ContactsDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get destinataires(): Prisma.DestinatairesDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get groupes(): Prisma.GroupesDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get associations(): Prisma.AssociationsDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get messages(): Prisma.MessagesDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get devis(): Prisma.DevisDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get lignesDevis(): Prisma.LignesDevisDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    get interactions(): Prisma.InteractionsDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
}
export declare function getPrismaClientClass(): PrismaClientConstructor;
