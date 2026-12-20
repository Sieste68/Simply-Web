import * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../models.js";
import { type PrismaClient } from "./class.js";
export type * from '../models.js';
export type DMMF = typeof runtime.DMMF;
export type PrismaPromise<T> = runtime.Types.Public.PrismaPromise<T>;
export declare const PrismaClientKnownRequestError: typeof runtime.PrismaClientKnownRequestError;
export type PrismaClientKnownRequestError = runtime.PrismaClientKnownRequestError;
export declare const PrismaClientUnknownRequestError: typeof runtime.PrismaClientUnknownRequestError;
export type PrismaClientUnknownRequestError = runtime.PrismaClientUnknownRequestError;
export declare const PrismaClientRustPanicError: typeof runtime.PrismaClientRustPanicError;
export type PrismaClientRustPanicError = runtime.PrismaClientRustPanicError;
export declare const PrismaClientInitializationError: typeof runtime.PrismaClientInitializationError;
export type PrismaClientInitializationError = runtime.PrismaClientInitializationError;
export declare const PrismaClientValidationError: typeof runtime.PrismaClientValidationError;
export type PrismaClientValidationError = runtime.PrismaClientValidationError;
export declare const sql: typeof runtime.sqltag;
export declare const empty: runtime.Sql;
export declare const join: typeof runtime.join;
export declare const raw: typeof runtime.raw;
export declare const Sql: typeof runtime.Sql;
export type Sql = runtime.Sql;
export declare const Decimal: typeof runtime.Decimal;
export type Decimal = runtime.Decimal;
export type DecimalJsLike = runtime.DecimalJsLike;
export type Extension = runtime.Types.Extensions.UserArgs;
export declare const getExtensionContext: typeof runtime.Extensions.getExtensionContext;
export type Args<T, F extends runtime.Operation> = runtime.Types.Public.Args<T, F>;
export type Payload<T, F extends runtime.Operation = never> = runtime.Types.Public.Payload<T, F>;
export type Result<T, A, F extends runtime.Operation> = runtime.Types.Public.Result<T, A, F>;
export type Exact<A, W> = runtime.Types.Public.Exact<A, W>;
export type PrismaVersion = {
    client: string;
    engine: string;
};
export declare const prismaVersion: PrismaVersion;
export type Bytes = runtime.Bytes;
export type JsonObject = runtime.JsonObject;
export type JsonArray = runtime.JsonArray;
export type JsonValue = runtime.JsonValue;
export type InputJsonObject = runtime.InputJsonObject;
export type InputJsonArray = runtime.InputJsonArray;
export type InputJsonValue = runtime.InputJsonValue;
export declare const NullTypes: {
    DbNull: (new (secret: never) => typeof runtime.DbNull);
    JsonNull: (new (secret: never) => typeof runtime.JsonNull);
    AnyNull: (new (secret: never) => typeof runtime.AnyNull);
};
export declare const DbNull: runtime.DbNullClass;
export declare const JsonNull: runtime.JsonNullClass;
export declare const AnyNull: runtime.AnyNullClass;
type SelectAndInclude = {
    select: any;
    include: any;
};
type SelectAndOmit = {
    select: any;
    omit: any;
};
type Prisma__Pick<T, K extends keyof T> = {
    [P in K]: T[P];
};
export type Enumerable<T> = T | Array<T>;
export type Subset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never;
};
export type PrismaClientConstructorArgs<Options extends PrismaClientOptions> = [
    PrismaClientOptions
] extends [Options] ? PrismaClientOptions : Subset<Options, PrismaClientOptions>;
export type SelectSubset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never;
} & (T extends SelectAndInclude ? 'Please either choose `select` or `include`.' : T extends SelectAndOmit ? 'Please either choose `select` or `omit`.' : {});
export type SubsetIntersection<T, U, K> = {
    [key in keyof T]: key extends keyof U ? T[key] : never;
} & K;
type Without<T, U> = {
    [P in Exclude<keyof T, keyof U>]?: never;
};
export type XOR<T, U> = T extends object ? U extends object ? ((Without<T, U> & U) | (Without<U, T> & T)) & object : U : T;
type IsObject<T extends any> = T extends Array<any> ? False : T extends Date ? False : T extends Uint8Array ? False : T extends BigInt ? False : T extends object ? True : False;
export type UnEnumerate<T extends unknown> = T extends Array<infer U> ? U : T;
type __Either<O extends object, K extends Key> = Omit<O, K> & {
    [P in K]: Prisma__Pick<O, P & keyof O>;
}[K];
type EitherStrict<O extends object, K extends Key> = Strict<__Either<O, K>>;
type EitherLoose<O extends object, K extends Key> = ComputeRaw<__Either<O, K>>;
type _Either<O extends object, K extends Key, strict extends Boolean> = {
    1: EitherStrict<O, K>;
    0: EitherLoose<O, K>;
}[strict];
export type Either<O extends object, K extends Key, strict extends Boolean = 1> = O extends unknown ? _Either<O, K, strict> : never;
export type Union = any;
export type PatchUndefined<O extends object, O1 extends object> = {
    [K in keyof O]: O[K] extends undefined ? At<O1, K> : O[K];
} & {};
export type IntersectOf<U extends Union> = (U extends unknown ? (k: U) => void : never) extends (k: infer I) => void ? I : never;
export type Overwrite<O extends object, O1 extends object> = {
    [K in keyof O]: K extends keyof O1 ? O1[K] : O[K];
} & {};
type _Merge<U extends object> = IntersectOf<Overwrite<U, {
    [K in keyof U]-?: At<U, K>;
}>>;
type Key = string | number | symbol;
type AtStrict<O extends object, K extends Key> = O[K & keyof O];
type AtLoose<O extends object, K extends Key> = O extends unknown ? AtStrict<O, K> : never;
export type At<O extends object, K extends Key, strict extends Boolean = 1> = {
    1: AtStrict<O, K>;
    0: AtLoose<O, K>;
}[strict];
export type ComputeRaw<A extends any> = A extends Function ? A : {
    [K in keyof A]: A[K];
} & {};
export type OptionalFlat<O> = {
    [K in keyof O]?: O[K];
} & {};
type _Record<K extends keyof any, T> = {
    [P in K]: T;
};
type NoExpand<T> = T extends unknown ? T : never;
export type AtLeast<O extends object, K extends string> = NoExpand<O extends unknown ? (K extends keyof O ? {
    [P in K]: O[P];
} & O : O) | {
    [P in keyof O as P extends K ? P : never]-?: O[P];
} & O : never>;
type _Strict<U, _U = U> = U extends unknown ? U & OptionalFlat<_Record<Exclude<Keys<_U>, keyof U>, never>> : never;
export type Strict<U extends object> = ComputeRaw<_Strict<U>>;
export type Merge<U extends object> = ComputeRaw<_Merge<Strict<U>>>;
export type Boolean = True | False;
export type True = 1;
export type False = 0;
export type Not<B extends Boolean> = {
    0: 1;
    1: 0;
}[B];
export type Extends<A1 extends any, A2 extends any> = [A1] extends [never] ? 0 : A1 extends A2 ? 1 : 0;
export type Has<U extends Union, U1 extends Union> = Not<Extends<Exclude<U1, U>, U1>>;
export type Or<B1 extends Boolean, B2 extends Boolean> = {
    0: {
        0: 0;
        1: 1;
    };
    1: {
        0: 1;
        1: 1;
    };
}[B1][B2];
export type Keys<U extends Union> = U extends unknown ? keyof U : never;
export type GetScalarType<T, O> = O extends object ? {
    [P in keyof T]: P extends keyof O ? O[P] : never;
} : never;
type FieldPaths<T, U = Omit<T, '_avg' | '_sum' | '_count' | '_min' | '_max'>> = IsObject<T> extends True ? U : T;
export type GetHavingFields<T> = {
    [K in keyof T]: Or<Or<Extends<'OR', K>, Extends<'AND', K>>, Extends<'NOT', K>> extends True ? T[K] extends infer TK ? GetHavingFields<UnEnumerate<TK> extends object ? Merge<UnEnumerate<TK>> : never> : never : {} extends FieldPaths<T[K]> ? never : K;
}[keyof T];
type _TupleToUnion<T> = T extends (infer E)[] ? E : never;
type TupleToUnion<K extends readonly any[]> = _TupleToUnion<K>;
export type MaybeTupleToUnion<T> = T extends any[] ? TupleToUnion<T> : T;
export type PickEnumerable<T, K extends Enumerable<keyof T> | keyof T> = Prisma__Pick<T, MaybeTupleToUnion<K>>;
export type ExcludeUnderscoreKeys<T extends string> = T extends `_${string}` ? never : T;
export type FieldRef<Model, FieldType> = runtime.FieldRef<Model, FieldType>;
type FieldRefInputType<Model, FieldType> = Model extends never ? never : FieldRef<Model, FieldType>;
export declare const ModelName: {
    readonly XData: "XData";
    readonly XUtilisateurs: "XUtilisateurs";
    readonly XHistoriques: "XHistoriques";
    readonly XLocalisations: "XLocalisations";
    readonly XMails: "XMails";
    readonly XTachesDeFond: "XTachesDeFond";
    readonly Adresses: "Adresses";
    readonly Membres: "Membres";
    readonly InfoBancaire: "InfoBancaire";
    readonly Participations: "Participations";
    readonly Activites: "Activites";
    readonly Factures: "Factures";
    readonly Reglements: "Reglements";
    readonly LignesFacture: "LignesFacture";
    readonly Caisse: "Caisse";
    readonly Donateurs: "Donateurs";
    readonly CA: "CA";
    readonly CA_Membres: "CA_Membres";
    readonly Documentation: "Documentation";
    readonly Documents: "Documents";
    readonly Contacts: "Contacts";
    readonly Destinataires: "Destinataires";
    readonly Groupes: "Groupes";
    readonly Associations: "Associations";
    readonly Messages: "Messages";
    readonly Devis: "Devis";
    readonly LignesDevis: "LignesDevis";
    readonly Interactions: "Interactions";
};
export type ModelName = (typeof ModelName)[keyof typeof ModelName];
export interface TypeMapCb<GlobalOmitOptions = {}> extends runtime.Types.Utils.Fn<{
    extArgs: runtime.Types.Extensions.InternalArgs;
}, runtime.Types.Utils.Record<string, any>> {
    returns: TypeMap<this['params']['extArgs'], GlobalOmitOptions>;
}
export type TypeMap<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> = {
    globalOmitOptions: {
        omit: GlobalOmitOptions;
    };
    meta: {
        modelProps: "xData" | "xUtilisateurs" | "xHistoriques" | "xLocalisations" | "xMails" | "xTachesDeFond" | "adresses" | "membres" | "infoBancaire" | "participations" | "activites" | "factures" | "reglements" | "lignesFacture" | "caisse" | "donateurs" | "cA" | "cA_Membres" | "documentation" | "documents" | "contacts" | "destinataires" | "groupes" | "associations" | "messages" | "devis" | "lignesDevis" | "interactions";
        txIsolationLevel: TransactionIsolationLevel;
    };
    model: {
        XData: {
            payload: Prisma.$XDataPayload<ExtArgs>;
            fields: Prisma.XDataFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.XDataFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XDataPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.XDataFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XDataPayload>;
                };
                findFirst: {
                    args: Prisma.XDataFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XDataPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.XDataFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XDataPayload>;
                };
                findMany: {
                    args: Prisma.XDataFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XDataPayload>[];
                };
                create: {
                    args: Prisma.XDataCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XDataPayload>;
                };
                createMany: {
                    args: Prisma.XDataCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.XDataCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XDataPayload>[];
                };
                delete: {
                    args: Prisma.XDataDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XDataPayload>;
                };
                update: {
                    args: Prisma.XDataUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XDataPayload>;
                };
                deleteMany: {
                    args: Prisma.XDataDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.XDataUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.XDataUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XDataPayload>[];
                };
                upsert: {
                    args: Prisma.XDataUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XDataPayload>;
                };
                aggregate: {
                    args: Prisma.XDataAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateXData>;
                };
                groupBy: {
                    args: Prisma.XDataGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.XDataGroupByOutputType>[];
                };
                count: {
                    args: Prisma.XDataCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.XDataCountAggregateOutputType> | number;
                };
            };
        };
        XUtilisateurs: {
            payload: Prisma.$XUtilisateursPayload<ExtArgs>;
            fields: Prisma.XUtilisateursFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.XUtilisateursFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XUtilisateursPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.XUtilisateursFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XUtilisateursPayload>;
                };
                findFirst: {
                    args: Prisma.XUtilisateursFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XUtilisateursPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.XUtilisateursFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XUtilisateursPayload>;
                };
                findMany: {
                    args: Prisma.XUtilisateursFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XUtilisateursPayload>[];
                };
                create: {
                    args: Prisma.XUtilisateursCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XUtilisateursPayload>;
                };
                createMany: {
                    args: Prisma.XUtilisateursCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.XUtilisateursCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XUtilisateursPayload>[];
                };
                delete: {
                    args: Prisma.XUtilisateursDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XUtilisateursPayload>;
                };
                update: {
                    args: Prisma.XUtilisateursUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XUtilisateursPayload>;
                };
                deleteMany: {
                    args: Prisma.XUtilisateursDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.XUtilisateursUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.XUtilisateursUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XUtilisateursPayload>[];
                };
                upsert: {
                    args: Prisma.XUtilisateursUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XUtilisateursPayload>;
                };
                aggregate: {
                    args: Prisma.XUtilisateursAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateXUtilisateurs>;
                };
                groupBy: {
                    args: Prisma.XUtilisateursGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.XUtilisateursGroupByOutputType>[];
                };
                count: {
                    args: Prisma.XUtilisateursCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.XUtilisateursCountAggregateOutputType> | number;
                };
            };
        };
        XHistoriques: {
            payload: Prisma.$XHistoriquesPayload<ExtArgs>;
            fields: Prisma.XHistoriquesFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.XHistoriquesFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XHistoriquesPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.XHistoriquesFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XHistoriquesPayload>;
                };
                findFirst: {
                    args: Prisma.XHistoriquesFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XHistoriquesPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.XHistoriquesFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XHistoriquesPayload>;
                };
                findMany: {
                    args: Prisma.XHistoriquesFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XHistoriquesPayload>[];
                };
                create: {
                    args: Prisma.XHistoriquesCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XHistoriquesPayload>;
                };
                createMany: {
                    args: Prisma.XHistoriquesCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.XHistoriquesCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XHistoriquesPayload>[];
                };
                delete: {
                    args: Prisma.XHistoriquesDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XHistoriquesPayload>;
                };
                update: {
                    args: Prisma.XHistoriquesUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XHistoriquesPayload>;
                };
                deleteMany: {
                    args: Prisma.XHistoriquesDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.XHistoriquesUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.XHistoriquesUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XHistoriquesPayload>[];
                };
                upsert: {
                    args: Prisma.XHistoriquesUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XHistoriquesPayload>;
                };
                aggregate: {
                    args: Prisma.XHistoriquesAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateXHistoriques>;
                };
                groupBy: {
                    args: Prisma.XHistoriquesGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.XHistoriquesGroupByOutputType>[];
                };
                count: {
                    args: Prisma.XHistoriquesCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.XHistoriquesCountAggregateOutputType> | number;
                };
            };
        };
        XLocalisations: {
            payload: Prisma.$XLocalisationsPayload<ExtArgs>;
            fields: Prisma.XLocalisationsFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.XLocalisationsFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XLocalisationsPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.XLocalisationsFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XLocalisationsPayload>;
                };
                findFirst: {
                    args: Prisma.XLocalisationsFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XLocalisationsPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.XLocalisationsFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XLocalisationsPayload>;
                };
                findMany: {
                    args: Prisma.XLocalisationsFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XLocalisationsPayload>[];
                };
                create: {
                    args: Prisma.XLocalisationsCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XLocalisationsPayload>;
                };
                createMany: {
                    args: Prisma.XLocalisationsCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.XLocalisationsCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XLocalisationsPayload>[];
                };
                delete: {
                    args: Prisma.XLocalisationsDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XLocalisationsPayload>;
                };
                update: {
                    args: Prisma.XLocalisationsUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XLocalisationsPayload>;
                };
                deleteMany: {
                    args: Prisma.XLocalisationsDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.XLocalisationsUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.XLocalisationsUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XLocalisationsPayload>[];
                };
                upsert: {
                    args: Prisma.XLocalisationsUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XLocalisationsPayload>;
                };
                aggregate: {
                    args: Prisma.XLocalisationsAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateXLocalisations>;
                };
                groupBy: {
                    args: Prisma.XLocalisationsGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.XLocalisationsGroupByOutputType>[];
                };
                count: {
                    args: Prisma.XLocalisationsCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.XLocalisationsCountAggregateOutputType> | number;
                };
            };
        };
        XMails: {
            payload: Prisma.$XMailsPayload<ExtArgs>;
            fields: Prisma.XMailsFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.XMailsFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XMailsPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.XMailsFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XMailsPayload>;
                };
                findFirst: {
                    args: Prisma.XMailsFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XMailsPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.XMailsFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XMailsPayload>;
                };
                findMany: {
                    args: Prisma.XMailsFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XMailsPayload>[];
                };
                create: {
                    args: Prisma.XMailsCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XMailsPayload>;
                };
                createMany: {
                    args: Prisma.XMailsCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.XMailsCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XMailsPayload>[];
                };
                delete: {
                    args: Prisma.XMailsDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XMailsPayload>;
                };
                update: {
                    args: Prisma.XMailsUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XMailsPayload>;
                };
                deleteMany: {
                    args: Prisma.XMailsDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.XMailsUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.XMailsUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XMailsPayload>[];
                };
                upsert: {
                    args: Prisma.XMailsUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XMailsPayload>;
                };
                aggregate: {
                    args: Prisma.XMailsAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateXMails>;
                };
                groupBy: {
                    args: Prisma.XMailsGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.XMailsGroupByOutputType>[];
                };
                count: {
                    args: Prisma.XMailsCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.XMailsCountAggregateOutputType> | number;
                };
            };
        };
        XTachesDeFond: {
            payload: Prisma.$XTachesDeFondPayload<ExtArgs>;
            fields: Prisma.XTachesDeFondFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.XTachesDeFondFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XTachesDeFondPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.XTachesDeFondFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XTachesDeFondPayload>;
                };
                findFirst: {
                    args: Prisma.XTachesDeFondFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XTachesDeFondPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.XTachesDeFondFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XTachesDeFondPayload>;
                };
                findMany: {
                    args: Prisma.XTachesDeFondFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XTachesDeFondPayload>[];
                };
                create: {
                    args: Prisma.XTachesDeFondCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XTachesDeFondPayload>;
                };
                createMany: {
                    args: Prisma.XTachesDeFondCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.XTachesDeFondCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XTachesDeFondPayload>[];
                };
                delete: {
                    args: Prisma.XTachesDeFondDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XTachesDeFondPayload>;
                };
                update: {
                    args: Prisma.XTachesDeFondUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XTachesDeFondPayload>;
                };
                deleteMany: {
                    args: Prisma.XTachesDeFondDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.XTachesDeFondUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.XTachesDeFondUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XTachesDeFondPayload>[];
                };
                upsert: {
                    args: Prisma.XTachesDeFondUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$XTachesDeFondPayload>;
                };
                aggregate: {
                    args: Prisma.XTachesDeFondAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateXTachesDeFond>;
                };
                groupBy: {
                    args: Prisma.XTachesDeFondGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.XTachesDeFondGroupByOutputType>[];
                };
                count: {
                    args: Prisma.XTachesDeFondCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.XTachesDeFondCountAggregateOutputType> | number;
                };
            };
        };
        Adresses: {
            payload: Prisma.$AdressesPayload<ExtArgs>;
            fields: Prisma.AdressesFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.AdressesFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$AdressesPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.AdressesFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$AdressesPayload>;
                };
                findFirst: {
                    args: Prisma.AdressesFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$AdressesPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.AdressesFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$AdressesPayload>;
                };
                findMany: {
                    args: Prisma.AdressesFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$AdressesPayload>[];
                };
                create: {
                    args: Prisma.AdressesCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$AdressesPayload>;
                };
                createMany: {
                    args: Prisma.AdressesCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.AdressesCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$AdressesPayload>[];
                };
                delete: {
                    args: Prisma.AdressesDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$AdressesPayload>;
                };
                update: {
                    args: Prisma.AdressesUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$AdressesPayload>;
                };
                deleteMany: {
                    args: Prisma.AdressesDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.AdressesUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.AdressesUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$AdressesPayload>[];
                };
                upsert: {
                    args: Prisma.AdressesUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$AdressesPayload>;
                };
                aggregate: {
                    args: Prisma.AdressesAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateAdresses>;
                };
                groupBy: {
                    args: Prisma.AdressesGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AdressesGroupByOutputType>[];
                };
                count: {
                    args: Prisma.AdressesCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AdressesCountAggregateOutputType> | number;
                };
            };
        };
        Membres: {
            payload: Prisma.$MembresPayload<ExtArgs>;
            fields: Prisma.MembresFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.MembresFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MembresPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.MembresFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MembresPayload>;
                };
                findFirst: {
                    args: Prisma.MembresFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MembresPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.MembresFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MembresPayload>;
                };
                findMany: {
                    args: Prisma.MembresFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MembresPayload>[];
                };
                create: {
                    args: Prisma.MembresCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MembresPayload>;
                };
                createMany: {
                    args: Prisma.MembresCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.MembresCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MembresPayload>[];
                };
                delete: {
                    args: Prisma.MembresDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MembresPayload>;
                };
                update: {
                    args: Prisma.MembresUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MembresPayload>;
                };
                deleteMany: {
                    args: Prisma.MembresDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.MembresUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.MembresUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MembresPayload>[];
                };
                upsert: {
                    args: Prisma.MembresUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MembresPayload>;
                };
                aggregate: {
                    args: Prisma.MembresAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateMembres>;
                };
                groupBy: {
                    args: Prisma.MembresGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.MembresGroupByOutputType>[];
                };
                count: {
                    args: Prisma.MembresCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.MembresCountAggregateOutputType> | number;
                };
            };
        };
        InfoBancaire: {
            payload: Prisma.$InfoBancairePayload<ExtArgs>;
            fields: Prisma.InfoBancaireFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.InfoBancaireFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$InfoBancairePayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.InfoBancaireFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$InfoBancairePayload>;
                };
                findFirst: {
                    args: Prisma.InfoBancaireFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$InfoBancairePayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.InfoBancaireFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$InfoBancairePayload>;
                };
                findMany: {
                    args: Prisma.InfoBancaireFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$InfoBancairePayload>[];
                };
                create: {
                    args: Prisma.InfoBancaireCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$InfoBancairePayload>;
                };
                createMany: {
                    args: Prisma.InfoBancaireCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.InfoBancaireCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$InfoBancairePayload>[];
                };
                delete: {
                    args: Prisma.InfoBancaireDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$InfoBancairePayload>;
                };
                update: {
                    args: Prisma.InfoBancaireUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$InfoBancairePayload>;
                };
                deleteMany: {
                    args: Prisma.InfoBancaireDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.InfoBancaireUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.InfoBancaireUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$InfoBancairePayload>[];
                };
                upsert: {
                    args: Prisma.InfoBancaireUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$InfoBancairePayload>;
                };
                aggregate: {
                    args: Prisma.InfoBancaireAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateInfoBancaire>;
                };
                groupBy: {
                    args: Prisma.InfoBancaireGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.InfoBancaireGroupByOutputType>[];
                };
                count: {
                    args: Prisma.InfoBancaireCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.InfoBancaireCountAggregateOutputType> | number;
                };
            };
        };
        Participations: {
            payload: Prisma.$ParticipationsPayload<ExtArgs>;
            fields: Prisma.ParticipationsFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.ParticipationsFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ParticipationsPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.ParticipationsFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ParticipationsPayload>;
                };
                findFirst: {
                    args: Prisma.ParticipationsFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ParticipationsPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.ParticipationsFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ParticipationsPayload>;
                };
                findMany: {
                    args: Prisma.ParticipationsFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ParticipationsPayload>[];
                };
                create: {
                    args: Prisma.ParticipationsCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ParticipationsPayload>;
                };
                createMany: {
                    args: Prisma.ParticipationsCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.ParticipationsCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ParticipationsPayload>[];
                };
                delete: {
                    args: Prisma.ParticipationsDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ParticipationsPayload>;
                };
                update: {
                    args: Prisma.ParticipationsUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ParticipationsPayload>;
                };
                deleteMany: {
                    args: Prisma.ParticipationsDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.ParticipationsUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.ParticipationsUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ParticipationsPayload>[];
                };
                upsert: {
                    args: Prisma.ParticipationsUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ParticipationsPayload>;
                };
                aggregate: {
                    args: Prisma.ParticipationsAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateParticipations>;
                };
                groupBy: {
                    args: Prisma.ParticipationsGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.ParticipationsGroupByOutputType>[];
                };
                count: {
                    args: Prisma.ParticipationsCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.ParticipationsCountAggregateOutputType> | number;
                };
            };
        };
        Activites: {
            payload: Prisma.$ActivitesPayload<ExtArgs>;
            fields: Prisma.ActivitesFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.ActivitesFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ActivitesPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.ActivitesFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ActivitesPayload>;
                };
                findFirst: {
                    args: Prisma.ActivitesFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ActivitesPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.ActivitesFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ActivitesPayload>;
                };
                findMany: {
                    args: Prisma.ActivitesFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ActivitesPayload>[];
                };
                create: {
                    args: Prisma.ActivitesCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ActivitesPayload>;
                };
                createMany: {
                    args: Prisma.ActivitesCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.ActivitesCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ActivitesPayload>[];
                };
                delete: {
                    args: Prisma.ActivitesDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ActivitesPayload>;
                };
                update: {
                    args: Prisma.ActivitesUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ActivitesPayload>;
                };
                deleteMany: {
                    args: Prisma.ActivitesDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.ActivitesUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.ActivitesUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ActivitesPayload>[];
                };
                upsert: {
                    args: Prisma.ActivitesUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ActivitesPayload>;
                };
                aggregate: {
                    args: Prisma.ActivitesAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateActivites>;
                };
                groupBy: {
                    args: Prisma.ActivitesGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.ActivitesGroupByOutputType>[];
                };
                count: {
                    args: Prisma.ActivitesCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.ActivitesCountAggregateOutputType> | number;
                };
            };
        };
        Factures: {
            payload: Prisma.$FacturesPayload<ExtArgs>;
            fields: Prisma.FacturesFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.FacturesFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FacturesPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.FacturesFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FacturesPayload>;
                };
                findFirst: {
                    args: Prisma.FacturesFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FacturesPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.FacturesFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FacturesPayload>;
                };
                findMany: {
                    args: Prisma.FacturesFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FacturesPayload>[];
                };
                create: {
                    args: Prisma.FacturesCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FacturesPayload>;
                };
                createMany: {
                    args: Prisma.FacturesCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.FacturesCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FacturesPayload>[];
                };
                delete: {
                    args: Prisma.FacturesDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FacturesPayload>;
                };
                update: {
                    args: Prisma.FacturesUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FacturesPayload>;
                };
                deleteMany: {
                    args: Prisma.FacturesDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.FacturesUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.FacturesUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FacturesPayload>[];
                };
                upsert: {
                    args: Prisma.FacturesUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$FacturesPayload>;
                };
                aggregate: {
                    args: Prisma.FacturesAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateFactures>;
                };
                groupBy: {
                    args: Prisma.FacturesGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.FacturesGroupByOutputType>[];
                };
                count: {
                    args: Prisma.FacturesCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.FacturesCountAggregateOutputType> | number;
                };
            };
        };
        Reglements: {
            payload: Prisma.$ReglementsPayload<ExtArgs>;
            fields: Prisma.ReglementsFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.ReglementsFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ReglementsPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.ReglementsFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ReglementsPayload>;
                };
                findFirst: {
                    args: Prisma.ReglementsFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ReglementsPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.ReglementsFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ReglementsPayload>;
                };
                findMany: {
                    args: Prisma.ReglementsFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ReglementsPayload>[];
                };
                create: {
                    args: Prisma.ReglementsCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ReglementsPayload>;
                };
                createMany: {
                    args: Prisma.ReglementsCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.ReglementsCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ReglementsPayload>[];
                };
                delete: {
                    args: Prisma.ReglementsDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ReglementsPayload>;
                };
                update: {
                    args: Prisma.ReglementsUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ReglementsPayload>;
                };
                deleteMany: {
                    args: Prisma.ReglementsDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.ReglementsUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.ReglementsUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ReglementsPayload>[];
                };
                upsert: {
                    args: Prisma.ReglementsUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ReglementsPayload>;
                };
                aggregate: {
                    args: Prisma.ReglementsAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateReglements>;
                };
                groupBy: {
                    args: Prisma.ReglementsGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.ReglementsGroupByOutputType>[];
                };
                count: {
                    args: Prisma.ReglementsCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.ReglementsCountAggregateOutputType> | number;
                };
            };
        };
        LignesFacture: {
            payload: Prisma.$LignesFacturePayload<ExtArgs>;
            fields: Prisma.LignesFactureFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.LignesFactureFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$LignesFacturePayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.LignesFactureFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$LignesFacturePayload>;
                };
                findFirst: {
                    args: Prisma.LignesFactureFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$LignesFacturePayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.LignesFactureFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$LignesFacturePayload>;
                };
                findMany: {
                    args: Prisma.LignesFactureFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$LignesFacturePayload>[];
                };
                create: {
                    args: Prisma.LignesFactureCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$LignesFacturePayload>;
                };
                createMany: {
                    args: Prisma.LignesFactureCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.LignesFactureCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$LignesFacturePayload>[];
                };
                delete: {
                    args: Prisma.LignesFactureDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$LignesFacturePayload>;
                };
                update: {
                    args: Prisma.LignesFactureUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$LignesFacturePayload>;
                };
                deleteMany: {
                    args: Prisma.LignesFactureDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.LignesFactureUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.LignesFactureUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$LignesFacturePayload>[];
                };
                upsert: {
                    args: Prisma.LignesFactureUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$LignesFacturePayload>;
                };
                aggregate: {
                    args: Prisma.LignesFactureAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateLignesFacture>;
                };
                groupBy: {
                    args: Prisma.LignesFactureGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.LignesFactureGroupByOutputType>[];
                };
                count: {
                    args: Prisma.LignesFactureCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.LignesFactureCountAggregateOutputType> | number;
                };
            };
        };
        Caisse: {
            payload: Prisma.$CaissePayload<ExtArgs>;
            fields: Prisma.CaisseFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.CaisseFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CaissePayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.CaisseFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CaissePayload>;
                };
                findFirst: {
                    args: Prisma.CaisseFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CaissePayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.CaisseFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CaissePayload>;
                };
                findMany: {
                    args: Prisma.CaisseFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CaissePayload>[];
                };
                create: {
                    args: Prisma.CaisseCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CaissePayload>;
                };
                createMany: {
                    args: Prisma.CaisseCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.CaisseCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CaissePayload>[];
                };
                delete: {
                    args: Prisma.CaisseDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CaissePayload>;
                };
                update: {
                    args: Prisma.CaisseUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CaissePayload>;
                };
                deleteMany: {
                    args: Prisma.CaisseDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.CaisseUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.CaisseUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CaissePayload>[];
                };
                upsert: {
                    args: Prisma.CaisseUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CaissePayload>;
                };
                aggregate: {
                    args: Prisma.CaisseAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateCaisse>;
                };
                groupBy: {
                    args: Prisma.CaisseGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.CaisseGroupByOutputType>[];
                };
                count: {
                    args: Prisma.CaisseCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.CaisseCountAggregateOutputType> | number;
                };
            };
        };
        Donateurs: {
            payload: Prisma.$DonateursPayload<ExtArgs>;
            fields: Prisma.DonateursFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.DonateursFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DonateursPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.DonateursFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DonateursPayload>;
                };
                findFirst: {
                    args: Prisma.DonateursFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DonateursPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.DonateursFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DonateursPayload>;
                };
                findMany: {
                    args: Prisma.DonateursFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DonateursPayload>[];
                };
                create: {
                    args: Prisma.DonateursCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DonateursPayload>;
                };
                createMany: {
                    args: Prisma.DonateursCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.DonateursCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DonateursPayload>[];
                };
                delete: {
                    args: Prisma.DonateursDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DonateursPayload>;
                };
                update: {
                    args: Prisma.DonateursUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DonateursPayload>;
                };
                deleteMany: {
                    args: Prisma.DonateursDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.DonateursUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.DonateursUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DonateursPayload>[];
                };
                upsert: {
                    args: Prisma.DonateursUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DonateursPayload>;
                };
                aggregate: {
                    args: Prisma.DonateursAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateDonateurs>;
                };
                groupBy: {
                    args: Prisma.DonateursGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.DonateursGroupByOutputType>[];
                };
                count: {
                    args: Prisma.DonateursCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.DonateursCountAggregateOutputType> | number;
                };
            };
        };
        CA: {
            payload: Prisma.$CAPayload<ExtArgs>;
            fields: Prisma.CAFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.CAFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CAPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.CAFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CAPayload>;
                };
                findFirst: {
                    args: Prisma.CAFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CAPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.CAFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CAPayload>;
                };
                findMany: {
                    args: Prisma.CAFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CAPayload>[];
                };
                create: {
                    args: Prisma.CACreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CAPayload>;
                };
                createMany: {
                    args: Prisma.CACreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.CACreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CAPayload>[];
                };
                delete: {
                    args: Prisma.CADeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CAPayload>;
                };
                update: {
                    args: Prisma.CAUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CAPayload>;
                };
                deleteMany: {
                    args: Prisma.CADeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.CAUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.CAUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CAPayload>[];
                };
                upsert: {
                    args: Prisma.CAUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CAPayload>;
                };
                aggregate: {
                    args: Prisma.CAAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateCA>;
                };
                groupBy: {
                    args: Prisma.CAGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.CAGroupByOutputType>[];
                };
                count: {
                    args: Prisma.CACountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.CACountAggregateOutputType> | number;
                };
            };
        };
        CA_Membres: {
            payload: Prisma.$CA_MembresPayload<ExtArgs>;
            fields: Prisma.CA_MembresFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.CA_MembresFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CA_MembresPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.CA_MembresFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CA_MembresPayload>;
                };
                findFirst: {
                    args: Prisma.CA_MembresFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CA_MembresPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.CA_MembresFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CA_MembresPayload>;
                };
                findMany: {
                    args: Prisma.CA_MembresFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CA_MembresPayload>[];
                };
                create: {
                    args: Prisma.CA_MembresCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CA_MembresPayload>;
                };
                createMany: {
                    args: Prisma.CA_MembresCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.CA_MembresCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CA_MembresPayload>[];
                };
                delete: {
                    args: Prisma.CA_MembresDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CA_MembresPayload>;
                };
                update: {
                    args: Prisma.CA_MembresUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CA_MembresPayload>;
                };
                deleteMany: {
                    args: Prisma.CA_MembresDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.CA_MembresUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.CA_MembresUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CA_MembresPayload>[];
                };
                upsert: {
                    args: Prisma.CA_MembresUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$CA_MembresPayload>;
                };
                aggregate: {
                    args: Prisma.CA_MembresAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateCA_Membres>;
                };
                groupBy: {
                    args: Prisma.CA_MembresGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.CA_MembresGroupByOutputType>[];
                };
                count: {
                    args: Prisma.CA_MembresCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.CA_MembresCountAggregateOutputType> | number;
                };
            };
        };
        Documentation: {
            payload: Prisma.$DocumentationPayload<ExtArgs>;
            fields: Prisma.DocumentationFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.DocumentationFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DocumentationPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.DocumentationFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DocumentationPayload>;
                };
                findFirst: {
                    args: Prisma.DocumentationFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DocumentationPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.DocumentationFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DocumentationPayload>;
                };
                findMany: {
                    args: Prisma.DocumentationFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DocumentationPayload>[];
                };
                create: {
                    args: Prisma.DocumentationCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DocumentationPayload>;
                };
                createMany: {
                    args: Prisma.DocumentationCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.DocumentationCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DocumentationPayload>[];
                };
                delete: {
                    args: Prisma.DocumentationDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DocumentationPayload>;
                };
                update: {
                    args: Prisma.DocumentationUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DocumentationPayload>;
                };
                deleteMany: {
                    args: Prisma.DocumentationDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.DocumentationUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.DocumentationUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DocumentationPayload>[];
                };
                upsert: {
                    args: Prisma.DocumentationUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DocumentationPayload>;
                };
                aggregate: {
                    args: Prisma.DocumentationAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateDocumentation>;
                };
                groupBy: {
                    args: Prisma.DocumentationGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.DocumentationGroupByOutputType>[];
                };
                count: {
                    args: Prisma.DocumentationCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.DocumentationCountAggregateOutputType> | number;
                };
            };
        };
        Documents: {
            payload: Prisma.$DocumentsPayload<ExtArgs>;
            fields: Prisma.DocumentsFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.DocumentsFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DocumentsPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.DocumentsFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DocumentsPayload>;
                };
                findFirst: {
                    args: Prisma.DocumentsFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DocumentsPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.DocumentsFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DocumentsPayload>;
                };
                findMany: {
                    args: Prisma.DocumentsFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DocumentsPayload>[];
                };
                create: {
                    args: Prisma.DocumentsCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DocumentsPayload>;
                };
                createMany: {
                    args: Prisma.DocumentsCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.DocumentsCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DocumentsPayload>[];
                };
                delete: {
                    args: Prisma.DocumentsDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DocumentsPayload>;
                };
                update: {
                    args: Prisma.DocumentsUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DocumentsPayload>;
                };
                deleteMany: {
                    args: Prisma.DocumentsDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.DocumentsUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.DocumentsUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DocumentsPayload>[];
                };
                upsert: {
                    args: Prisma.DocumentsUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DocumentsPayload>;
                };
                aggregate: {
                    args: Prisma.DocumentsAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateDocuments>;
                };
                groupBy: {
                    args: Prisma.DocumentsGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.DocumentsGroupByOutputType>[];
                };
                count: {
                    args: Prisma.DocumentsCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.DocumentsCountAggregateOutputType> | number;
                };
            };
        };
        Contacts: {
            payload: Prisma.$ContactsPayload<ExtArgs>;
            fields: Prisma.ContactsFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.ContactsFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ContactsPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.ContactsFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ContactsPayload>;
                };
                findFirst: {
                    args: Prisma.ContactsFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ContactsPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.ContactsFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ContactsPayload>;
                };
                findMany: {
                    args: Prisma.ContactsFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ContactsPayload>[];
                };
                create: {
                    args: Prisma.ContactsCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ContactsPayload>;
                };
                createMany: {
                    args: Prisma.ContactsCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.ContactsCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ContactsPayload>[];
                };
                delete: {
                    args: Prisma.ContactsDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ContactsPayload>;
                };
                update: {
                    args: Prisma.ContactsUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ContactsPayload>;
                };
                deleteMany: {
                    args: Prisma.ContactsDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.ContactsUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.ContactsUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ContactsPayload>[];
                };
                upsert: {
                    args: Prisma.ContactsUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$ContactsPayload>;
                };
                aggregate: {
                    args: Prisma.ContactsAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateContacts>;
                };
                groupBy: {
                    args: Prisma.ContactsGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.ContactsGroupByOutputType>[];
                };
                count: {
                    args: Prisma.ContactsCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.ContactsCountAggregateOutputType> | number;
                };
            };
        };
        Destinataires: {
            payload: Prisma.$DestinatairesPayload<ExtArgs>;
            fields: Prisma.DestinatairesFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.DestinatairesFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DestinatairesPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.DestinatairesFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DestinatairesPayload>;
                };
                findFirst: {
                    args: Prisma.DestinatairesFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DestinatairesPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.DestinatairesFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DestinatairesPayload>;
                };
                findMany: {
                    args: Prisma.DestinatairesFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DestinatairesPayload>[];
                };
                create: {
                    args: Prisma.DestinatairesCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DestinatairesPayload>;
                };
                createMany: {
                    args: Prisma.DestinatairesCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.DestinatairesCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DestinatairesPayload>[];
                };
                delete: {
                    args: Prisma.DestinatairesDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DestinatairesPayload>;
                };
                update: {
                    args: Prisma.DestinatairesUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DestinatairesPayload>;
                };
                deleteMany: {
                    args: Prisma.DestinatairesDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.DestinatairesUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.DestinatairesUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DestinatairesPayload>[];
                };
                upsert: {
                    args: Prisma.DestinatairesUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DestinatairesPayload>;
                };
                aggregate: {
                    args: Prisma.DestinatairesAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateDestinataires>;
                };
                groupBy: {
                    args: Prisma.DestinatairesGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.DestinatairesGroupByOutputType>[];
                };
                count: {
                    args: Prisma.DestinatairesCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.DestinatairesCountAggregateOutputType> | number;
                };
            };
        };
        Groupes: {
            payload: Prisma.$GroupesPayload<ExtArgs>;
            fields: Prisma.GroupesFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.GroupesFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$GroupesPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.GroupesFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$GroupesPayload>;
                };
                findFirst: {
                    args: Prisma.GroupesFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$GroupesPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.GroupesFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$GroupesPayload>;
                };
                findMany: {
                    args: Prisma.GroupesFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$GroupesPayload>[];
                };
                create: {
                    args: Prisma.GroupesCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$GroupesPayload>;
                };
                createMany: {
                    args: Prisma.GroupesCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.GroupesCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$GroupesPayload>[];
                };
                delete: {
                    args: Prisma.GroupesDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$GroupesPayload>;
                };
                update: {
                    args: Prisma.GroupesUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$GroupesPayload>;
                };
                deleteMany: {
                    args: Prisma.GroupesDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.GroupesUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.GroupesUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$GroupesPayload>[];
                };
                upsert: {
                    args: Prisma.GroupesUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$GroupesPayload>;
                };
                aggregate: {
                    args: Prisma.GroupesAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateGroupes>;
                };
                groupBy: {
                    args: Prisma.GroupesGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.GroupesGroupByOutputType>[];
                };
                count: {
                    args: Prisma.GroupesCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.GroupesCountAggregateOutputType> | number;
                };
            };
        };
        Associations: {
            payload: Prisma.$AssociationsPayload<ExtArgs>;
            fields: Prisma.AssociationsFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.AssociationsFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$AssociationsPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.AssociationsFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$AssociationsPayload>;
                };
                findFirst: {
                    args: Prisma.AssociationsFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$AssociationsPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.AssociationsFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$AssociationsPayload>;
                };
                findMany: {
                    args: Prisma.AssociationsFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$AssociationsPayload>[];
                };
                create: {
                    args: Prisma.AssociationsCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$AssociationsPayload>;
                };
                createMany: {
                    args: Prisma.AssociationsCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.AssociationsCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$AssociationsPayload>[];
                };
                delete: {
                    args: Prisma.AssociationsDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$AssociationsPayload>;
                };
                update: {
                    args: Prisma.AssociationsUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$AssociationsPayload>;
                };
                deleteMany: {
                    args: Prisma.AssociationsDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.AssociationsUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.AssociationsUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$AssociationsPayload>[];
                };
                upsert: {
                    args: Prisma.AssociationsUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$AssociationsPayload>;
                };
                aggregate: {
                    args: Prisma.AssociationsAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateAssociations>;
                };
                groupBy: {
                    args: Prisma.AssociationsGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AssociationsGroupByOutputType>[];
                };
                count: {
                    args: Prisma.AssociationsCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AssociationsCountAggregateOutputType> | number;
                };
            };
        };
        Messages: {
            payload: Prisma.$MessagesPayload<ExtArgs>;
            fields: Prisma.MessagesFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.MessagesFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MessagesPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.MessagesFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MessagesPayload>;
                };
                findFirst: {
                    args: Prisma.MessagesFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MessagesPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.MessagesFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MessagesPayload>;
                };
                findMany: {
                    args: Prisma.MessagesFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MessagesPayload>[];
                };
                create: {
                    args: Prisma.MessagesCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MessagesPayload>;
                };
                createMany: {
                    args: Prisma.MessagesCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.MessagesCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MessagesPayload>[];
                };
                delete: {
                    args: Prisma.MessagesDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MessagesPayload>;
                };
                update: {
                    args: Prisma.MessagesUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MessagesPayload>;
                };
                deleteMany: {
                    args: Prisma.MessagesDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.MessagesUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.MessagesUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MessagesPayload>[];
                };
                upsert: {
                    args: Prisma.MessagesUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$MessagesPayload>;
                };
                aggregate: {
                    args: Prisma.MessagesAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateMessages>;
                };
                groupBy: {
                    args: Prisma.MessagesGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.MessagesGroupByOutputType>[];
                };
                count: {
                    args: Prisma.MessagesCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.MessagesCountAggregateOutputType> | number;
                };
            };
        };
        Devis: {
            payload: Prisma.$DevisPayload<ExtArgs>;
            fields: Prisma.DevisFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.DevisFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DevisPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.DevisFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DevisPayload>;
                };
                findFirst: {
                    args: Prisma.DevisFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DevisPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.DevisFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DevisPayload>;
                };
                findMany: {
                    args: Prisma.DevisFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DevisPayload>[];
                };
                create: {
                    args: Prisma.DevisCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DevisPayload>;
                };
                createMany: {
                    args: Prisma.DevisCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.DevisCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DevisPayload>[];
                };
                delete: {
                    args: Prisma.DevisDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DevisPayload>;
                };
                update: {
                    args: Prisma.DevisUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DevisPayload>;
                };
                deleteMany: {
                    args: Prisma.DevisDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.DevisUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.DevisUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DevisPayload>[];
                };
                upsert: {
                    args: Prisma.DevisUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$DevisPayload>;
                };
                aggregate: {
                    args: Prisma.DevisAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateDevis>;
                };
                groupBy: {
                    args: Prisma.DevisGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.DevisGroupByOutputType>[];
                };
                count: {
                    args: Prisma.DevisCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.DevisCountAggregateOutputType> | number;
                };
            };
        };
        LignesDevis: {
            payload: Prisma.$LignesDevisPayload<ExtArgs>;
            fields: Prisma.LignesDevisFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.LignesDevisFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$LignesDevisPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.LignesDevisFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$LignesDevisPayload>;
                };
                findFirst: {
                    args: Prisma.LignesDevisFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$LignesDevisPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.LignesDevisFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$LignesDevisPayload>;
                };
                findMany: {
                    args: Prisma.LignesDevisFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$LignesDevisPayload>[];
                };
                create: {
                    args: Prisma.LignesDevisCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$LignesDevisPayload>;
                };
                createMany: {
                    args: Prisma.LignesDevisCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.LignesDevisCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$LignesDevisPayload>[];
                };
                delete: {
                    args: Prisma.LignesDevisDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$LignesDevisPayload>;
                };
                update: {
                    args: Prisma.LignesDevisUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$LignesDevisPayload>;
                };
                deleteMany: {
                    args: Prisma.LignesDevisDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.LignesDevisUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.LignesDevisUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$LignesDevisPayload>[];
                };
                upsert: {
                    args: Prisma.LignesDevisUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$LignesDevisPayload>;
                };
                aggregate: {
                    args: Prisma.LignesDevisAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateLignesDevis>;
                };
                groupBy: {
                    args: Prisma.LignesDevisGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.LignesDevisGroupByOutputType>[];
                };
                count: {
                    args: Prisma.LignesDevisCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.LignesDevisCountAggregateOutputType> | number;
                };
            };
        };
        Interactions: {
            payload: Prisma.$InteractionsPayload<ExtArgs>;
            fields: Prisma.InteractionsFieldRefs;
            operations: {
                findUnique: {
                    args: Prisma.InteractionsFindUniqueArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$InteractionsPayload> | null;
                };
                findUniqueOrThrow: {
                    args: Prisma.InteractionsFindUniqueOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$InteractionsPayload>;
                };
                findFirst: {
                    args: Prisma.InteractionsFindFirstArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$InteractionsPayload> | null;
                };
                findFirstOrThrow: {
                    args: Prisma.InteractionsFindFirstOrThrowArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$InteractionsPayload>;
                };
                findMany: {
                    args: Prisma.InteractionsFindManyArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$InteractionsPayload>[];
                };
                create: {
                    args: Prisma.InteractionsCreateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$InteractionsPayload>;
                };
                createMany: {
                    args: Prisma.InteractionsCreateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                createManyAndReturn: {
                    args: Prisma.InteractionsCreateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$InteractionsPayload>[];
                };
                delete: {
                    args: Prisma.InteractionsDeleteArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$InteractionsPayload>;
                };
                update: {
                    args: Prisma.InteractionsUpdateArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$InteractionsPayload>;
                };
                deleteMany: {
                    args: Prisma.InteractionsDeleteManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateMany: {
                    args: Prisma.InteractionsUpdateManyArgs<ExtArgs>;
                    result: BatchPayload;
                };
                updateManyAndReturn: {
                    args: Prisma.InteractionsUpdateManyAndReturnArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$InteractionsPayload>[];
                };
                upsert: {
                    args: Prisma.InteractionsUpsertArgs<ExtArgs>;
                    result: runtime.Types.Utils.PayloadToResult<Prisma.$InteractionsPayload>;
                };
                aggregate: {
                    args: Prisma.InteractionsAggregateArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.AggregateInteractions>;
                };
                groupBy: {
                    args: Prisma.InteractionsGroupByArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.InteractionsGroupByOutputType>[];
                };
                count: {
                    args: Prisma.InteractionsCountArgs<ExtArgs>;
                    result: runtime.Types.Utils.Optional<Prisma.InteractionsCountAggregateOutputType> | number;
                };
            };
        };
    };
} & {
    other: {
        payload: any;
        operations: {
            $executeRaw: {
                args: [query: TemplateStringsArray | Sql, ...values: any[]];
                result: any;
            };
            $executeRawUnsafe: {
                args: [query: string, ...values: any[]];
                result: any;
            };
            $queryRaw: {
                args: [query: TemplateStringsArray | Sql, ...values: any[]];
                result: any;
            };
            $queryRawUnsafe: {
                args: [query: string, ...values: any[]];
                result: any;
            };
        };
    };
};
export declare const TransactionIsolationLevel: {
    readonly ReadUncommitted: "ReadUncommitted";
    readonly ReadCommitted: "ReadCommitted";
    readonly RepeatableRead: "RepeatableRead";
    readonly Serializable: "Serializable";
};
export type TransactionIsolationLevel = (typeof TransactionIsolationLevel)[keyof typeof TransactionIsolationLevel];
export declare const XDataScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly XNom: "XNom";
    readonly XType: "XType";
    readonly XDate: "XDate";
    readonly XHeure: "XHeure";
    readonly XEntier: "XEntier";
    readonly XValeur: "XValeur";
    readonly XAlpha: "XAlpha";
    readonly XTexte: "XTexte";
    readonly XTexteSup: "XTexteSup";
    readonly XImage: "XImage";
    readonly XImageSup: "XImageSup";
    readonly XBlob: "XBlob";
    readonly XBool: "XBool";
    readonly XBoolSup: "XBoolSup";
    readonly XDateSup: "XDateSup";
    readonly TailleBlob: "TailleBlob";
    readonly XObjet: "XObjet";
};
export type XDataScalarFieldEnum = (typeof XDataScalarFieldEnum)[keyof typeof XDataScalarFieldEnum];
export declare const XUtilisateursScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly Nom: "Nom";
    readonly Prenom: "Prenom";
    readonly Initiales: "Initiales";
    readonly Passoire: "Passoire";
    readonly Anniversaire: "Anniversaire";
    readonly Mec: "Mec";
    readonly NomJeuneFille: "NomJeuneFille";
    readonly Email: "Email";
    readonly MotsClefs: "MotsClefs";
    readonly ID4DUtilisateur: "ID4DUtilisateur";
    readonly AccesStructure: "AccesStructure";
};
export type XUtilisateursScalarFieldEnum = (typeof XUtilisateursScalarFieldEnum)[keyof typeof XUtilisateursScalarFieldEnum];
export declare const XHistoriquesScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly InitialesUtilisateur: "InitialesUtilisateur";
    readonly Histoire: "Histoire";
    readonly DateDebut: "DateDebut";
    readonly DateFin: "DateFin";
    readonly Plein: "Plein";
};
export type XHistoriquesScalarFieldEnum = (typeof XHistoriquesScalarFieldEnum)[keyof typeof XHistoriquesScalarFieldEnum];
export declare const XLocalisationsScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly UUIDUtilisateur: "UUIDUtilisateur";
    readonly Adresse1: "Adresse1";
    readonly Adresse2: "Adresse2";
    readonly Adresse3: "Adresse3";
    readonly CodePostal: "CodePostal";
    readonly Ville: "Ville";
    readonly Longitude: "Longitude";
    readonly Latitude: "Latitude";
    readonly EMail1: "EMail1";
    readonly EMail2: "EMail2";
    readonly Phone1: "Phone1";
    readonly Phone2: "Phone2";
    readonly Remarques: "Remarques";
    readonly TypeLocalisation: "TypeLocalisation";
    readonly Pays: "Pays";
};
export type XLocalisationsScalarFieldEnum = (typeof XLocalisationsScalarFieldEnum)[keyof typeof XLocalisationsScalarFieldEnum];
export declare const XMailsScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly MailIDMessage: "MailIDMessage";
    readonly MailDe: "MailDe";
    readonly MailA: "MailA";
    readonly MailDateEnvoi: "MailDateEnvoi";
    readonly MailDateHeureEnvoi: "MailDateHeureEnvoi";
    readonly MailDateHeureReception: "MailDateHeureReception";
    readonly MailObjet: "MailObjet";
    readonly MailCopieA: "MailCopieA";
    readonly MailNomFichier: "MailNomFichier";
    readonly MailEdition: "MailEdition";
    readonly MailEnvoi: "MailEnvoi";
    readonly MailCorpsMessage: "MailCorpsMessage";
    readonly MailEntrantNonLu: "MailEntrantNonLu";
    readonly MailClassement: "MailClassement";
};
export type XMailsScalarFieldEnum = (typeof XMailsScalarFieldEnum)[keyof typeof XMailsScalarFieldEnum];
export declare const XTachesDeFondScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly ObjetTdF: "ObjetTdF";
    readonly BlobTdF: "BlobTdF";
    readonly OrdrePassage: "OrdrePassage";
};
export type XTachesDeFondScalarFieldEnum = (typeof XTachesDeFondScalarFieldEnum)[keyof typeof XTachesDeFondScalarFieldEnum];
export declare const AdressesScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly MembreUUID: "MembreUUID";
    readonly Adresse1: "Adresse1";
    readonly Adresse2: "Adresse2";
    readonly CP: "CP";
    readonly Ville: "Ville";
    readonly Pays: "Pays";
};
export type AdressesScalarFieldEnum = (typeof AdressesScalarFieldEnum)[keyof typeof AdressesScalarFieldEnum];
export declare const MembresScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly Regroupement: "Regroupement";
    readonly Nom: "Nom";
    readonly Prenom: "Prenom";
    readonly Civilite: "Civilite";
    readonly Actif: "Actif";
    readonly DatedeNaissance: "DatedeNaissance";
    readonly DateInscription: "DateInscription";
    readonly DateSortie: "DateSortie";
    readonly EstUnProspect: "EstUnProspect";
    readonly TypeProspect: "TypeProspect";
    readonly Notes: "Notes";
    readonly Photo: "Photo";
    readonly Entreprise: "Entreprise";
    readonly Licence: "Licence";
    readonly DroitImage: "DroitImage";
    readonly Assurance: "Assurance";
    readonly CM: "CM";
    readonly Famille: "Famille";
};
export type MembresScalarFieldEnum = (typeof MembresScalarFieldEnum)[keyof typeof MembresScalarFieldEnum];
export declare const InfoBancaireScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly Infos: "Infos";
};
export type InfoBancaireScalarFieldEnum = (typeof InfoBancaireScalarFieldEnum)[keyof typeof InfoBancaireScalarFieldEnum];
export declare const ParticipationsScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly MembreUUID: "MembreUUID";
    readonly ActiviteUUID: "ActiviteUUID";
    readonly Present: "Present";
    readonly Detail: "Detail";
    readonly DatePresta: "DatePresta";
};
export type ParticipationsScalarFieldEnum = (typeof ParticipationsScalarFieldEnum)[keyof typeof ParticipationsScalarFieldEnum];
export declare const ActivitesScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly Code: "Code";
    readonly Description: "Description";
    readonly Tarif: "Tarif";
    readonly TauxTVA: "TauxTVA";
    readonly Prestation: "Prestation";
    readonly DateDebut: "DateDebut";
    readonly DateFin: "DateFin";
    readonly Duree: "Duree";
};
export type ActivitesScalarFieldEnum = (typeof ActivitesScalarFieldEnum)[keyof typeof ActivitesScalarFieldEnum];
export declare const FacturesScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly MembreUUID: "MembreUUID";
    readonly DateEmission: "DateEmission";
    readonly Statut: "Statut";
    readonly IDinterne: "IDinterne";
    readonly IDFacture: "IDFacture";
    readonly QuittanceNumero: "QuittanceNumero";
    readonly dateQuittance: "dateQuittance";
    readonly TotalHT: "TotalHT";
    readonly Remarque: "Remarque";
    readonly Checksum: "Checksum";
    readonly TotalTVA: "TotalTVA";
    readonly RemiseCalculee: "RemiseCalculee";
    readonly Acompte: "Acompte";
    readonly Remise: "Remise";
    readonly Reouverture: "Reouverture";
    readonly Reouv_commentaire: "Reouv_commentaire";
    readonly Type: "Type";
};
export type FacturesScalarFieldEnum = (typeof FacturesScalarFieldEnum)[keyof typeof FacturesScalarFieldEnum];
export declare const ReglementsScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly FactureUUID: "FactureUUID";
    readonly DateCloture: "DateCloture";
    readonly TypePaiement: "TypePaiement";
    readonly Montant: "Montant";
    readonly RecuEspece: "RecuEspece";
    readonly NumeroCheque: "NumeroCheque";
    readonly Banque: "Banque";
    readonly CotisationSociale: "CotisationSociale";
    readonly CodeImputation: "CodeImputation";
    readonly DateEmission: "DateEmission";
};
export type ReglementsScalarFieldEnum = (typeof ReglementsScalarFieldEnum)[keyof typeof ReglementsScalarFieldEnum];
export declare const LignesFactureScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly FactureUUID: "FactureUUID";
    readonly CodeActivite: "CodeActivite";
    readonly Description: "Description";
    readonly Quantite: "Quantite";
    readonly MontantHT: "MontantHT";
    readonly TauxTVA: "TauxTVA";
};
export type LignesFactureScalarFieldEnum = (typeof LignesFactureScalarFieldEnum)[keyof typeof LignesFactureScalarFieldEnum];
export declare const CaisseScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly ReglementUUID: "ReglementUUID";
    readonly DateEmission: "DateEmission";
    readonly Description: "Description";
    readonly MontantHT: "MontantHT";
    readonly MontantTVA: "MontantTVA";
    readonly MontantTTC: "MontantTTC";
    readonly CodeImputation: "CodeImputation";
    readonly Recette: "Recette";
    readonly DateCloture: "DateCloture";
    readonly Verifie: "Verifie";
    readonly Checksum: "Checksum";
    readonly PieceNumero: "PieceNumero";
    readonly CotisationSociale: "CotisationSociale";
    readonly TypePaiement: "TypePaiement";
    readonly NumeroCheque: "NumeroCheque";
};
export type CaisseScalarFieldEnum = (typeof CaisseScalarFieldEnum)[keyof typeof CaisseScalarFieldEnum];
export declare const DonateursScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly Civilite: "Civilite";
    readonly Nom: "Nom";
    readonly Prenom: "Prenom";
    readonly DateDuDon: "DateDuDon";
    readonly Montant: "Montant";
    readonly ImpressionCERFA: "ImpressionCERFA";
    readonly cerfaDon: "cerfaDon";
    readonly Checksum: "Checksum";
    readonly ID_Don: "ID_Don";
};
export type DonateursScalarFieldEnum = (typeof DonateursScalarFieldEnum)[keyof typeof DonateursScalarFieldEnum];
export declare const CAScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly DateDebut: "DateDebut";
    readonly DateFin: "DateFin";
    readonly DateAG: "DateAG";
    readonly Description: "Description";
};
export type CAScalarFieldEnum = (typeof CAScalarFieldEnum)[keyof typeof CAScalarFieldEnum];
export declare const CA_MembresScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly CA_UUID: "CA_UUID";
    readonly Civilite: "Civilite";
    readonly Nom: "Nom";
    readonly Prenom: "Prenom";
    readonly Fonction: "Fonction";
    readonly MembreUUID: "MembreUUID";
};
export type CA_MembresScalarFieldEnum = (typeof CA_MembresScalarFieldEnum)[keyof typeof CA_MembresScalarFieldEnum];
export declare const DocumentationScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly Nature: "Nature";
    readonly Note: "Note";
    readonly DateAjout: "DateAjout";
};
export type DocumentationScalarFieldEnum = (typeof DocumentationScalarFieldEnum)[keyof typeof DocumentationScalarFieldEnum];
export declare const DocumentsScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly RefTable: "RefTable";
    readonly RefUUID: "RefUUID";
    readonly Nom: "Nom";
    readonly Doc: "Doc";
    readonly Extension: "Extension";
};
export type DocumentsScalarFieldEnum = (typeof DocumentsScalarFieldEnum)[keyof typeof DocumentsScalarFieldEnum];
export declare const ContactsScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly Nature: "Nature";
    readonly Coordonnee: "Coordonnee";
    readonly Principal: "Principal";
    readonly MembreUUID: "MembreUUID";
};
export type ContactsScalarFieldEnum = (typeof ContactsScalarFieldEnum)[keyof typeof ContactsScalarFieldEnum];
export declare const DestinatairesScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly MembreUUID: "MembreUUID";
    readonly MessageUUID: "MessageUUID";
    readonly onError: "onError";
};
export type DestinatairesScalarFieldEnum = (typeof DestinatairesScalarFieldEnum)[keyof typeof DestinatairesScalarFieldEnum];
export declare const GroupesScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly Nom: "Nom";
};
export type GroupesScalarFieldEnum = (typeof GroupesScalarFieldEnum)[keyof typeof GroupesScalarFieldEnum];
export declare const AssociationsScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly MembreUUID: "MembreUUID";
    readonly GroupeUUID: "GroupeUUID";
};
export type AssociationsScalarFieldEnum = (typeof AssociationsScalarFieldEnum)[keyof typeof AssociationsScalarFieldEnum];
export declare const MessagesScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly MembreUUID: "MembreUUID";
    readonly Texte: "Texte";
    readonly ObjetMessage: "ObjetMessage";
    readonly DateEnvoi: "DateEnvoi";
    readonly HeureEnvoi: "HeureEnvoi";
    readonly EnvoiRealise: "EnvoiRealise";
    readonly NbPJ: "NbPJ";
};
export type MessagesScalarFieldEnum = (typeof MessagesScalarFieldEnum)[keyof typeof MessagesScalarFieldEnum];
export declare const DevisScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly MembreUUID: "MembreUUID";
    readonly DateEmission: "DateEmission";
    readonly Statut: "Statut";
    readonly Remarque: "Remarque";
    readonly TotalHT: "TotalHT";
    readonly TotalTVA: "TotalTVA";
    readonly IDDevis: "IDDevis";
    readonly ValidTo: "ValidTo";
    readonly Remise: "Remise";
    readonly RemiseCalculee: "RemiseCalculee";
};
export type DevisScalarFieldEnum = (typeof DevisScalarFieldEnum)[keyof typeof DevisScalarFieldEnum];
export declare const LignesDevisScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly DevisUUID: "DevisUUID";
    readonly CodeActivite: "CodeActivite";
    readonly Description: "Description";
    readonly Quantite: "Quantite";
    readonly MontantHT: "MontantHT";
    readonly TauxTVA: "TauxTVA";
};
export type LignesDevisScalarFieldEnum = (typeof LignesDevisScalarFieldEnum)[keyof typeof LignesDevisScalarFieldEnum];
export declare const InteractionsScalarFieldEnum: {
    readonly PK_UUID: "PK_UUID";
    readonly MembreUUID: "MembreUUID";
    readonly Quand: "Quand";
    readonly Sujet: "Sujet";
    readonly Commentaire: "Commentaire";
    readonly Nature: "Nature";
};
export type InteractionsScalarFieldEnum = (typeof InteractionsScalarFieldEnum)[keyof typeof InteractionsScalarFieldEnum];
export declare const SortOrder: {
    readonly asc: "asc";
    readonly desc: "desc";
};
export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder];
export declare const NullableJsonNullValueInput: {
    readonly DbNull: runtime.DbNullClass;
    readonly JsonNull: runtime.JsonNullClass;
};
export type NullableJsonNullValueInput = (typeof NullableJsonNullValueInput)[keyof typeof NullableJsonNullValueInput];
export declare const QueryMode: {
    readonly default: "default";
    readonly insensitive: "insensitive";
};
export type QueryMode = (typeof QueryMode)[keyof typeof QueryMode];
export declare const JsonNullValueFilter: {
    readonly DbNull: runtime.DbNullClass;
    readonly JsonNull: runtime.JsonNullClass;
    readonly AnyNull: runtime.AnyNullClass;
};
export type JsonNullValueFilter = (typeof JsonNullValueFilter)[keyof typeof JsonNullValueFilter];
export declare const NullsOrder: {
    readonly first: "first";
    readonly last: "last";
};
export type NullsOrder = (typeof NullsOrder)[keyof typeof NullsOrder];
export type StringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String'>;
export type ListStringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String[]'>;
export type DateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime'>;
export type ListDateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime[]'>;
export type IntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int'>;
export type ListIntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int[]'>;
export type FloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float'>;
export type ListFloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float[]'>;
export type BooleanFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Boolean'>;
export type JsonFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Json'>;
export type EnumQueryModeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'QueryMode'>;
export type BytesFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Bytes'>;
export type ListBytesFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Bytes[]'>;
export type DecimalFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Decimal'>;
export type ListDecimalFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Decimal[]'>;
export type BatchPayload = {
    count: number;
};
export declare const defineExtension: runtime.Types.Extensions.ExtendsHook<"define", TypeMapCb, runtime.Types.Extensions.DefaultArgs>;
export type DefaultPrismaClient = PrismaClient;
export type ErrorFormat = 'pretty' | 'colorless' | 'minimal';
export interface PrismaClientBaseOptions {
    errorFormat?: ErrorFormat;
    log?: (LogLevel | LogDefinition)[];
    transactionOptions?: {
        maxWait?: number;
        timeout?: number;
        isolationLevel?: TransactionIsolationLevel;
    };
    omit?: GlobalOmitConfig;
    comments?: runtime.SqlCommenterPlugin[];
    queryPlanCacheMaxSize?: number;
}
export interface PrismaClientOptionsWithAccelerateUrl extends PrismaClientBaseOptions {
    accelerateUrl: string;
    adapter?: never;
}
export interface PrismaClientOptionsWithAdapter extends PrismaClientBaseOptions {
    adapter: runtime.SqlDriverAdapterFactory;
    accelerateUrl?: never;
}
export type PrismaClientOptions = PrismaClientOptionsWithAccelerateUrl | PrismaClientOptionsWithAdapter;
export type GlobalOmitConfig = {
    xData?: Prisma.XDataOmit;
    xUtilisateurs?: Prisma.XUtilisateursOmit;
    xHistoriques?: Prisma.XHistoriquesOmit;
    xLocalisations?: Prisma.XLocalisationsOmit;
    xMails?: Prisma.XMailsOmit;
    xTachesDeFond?: Prisma.XTachesDeFondOmit;
    adresses?: Prisma.AdressesOmit;
    membres?: Prisma.MembresOmit;
    infoBancaire?: Prisma.InfoBancaireOmit;
    participations?: Prisma.ParticipationsOmit;
    activites?: Prisma.ActivitesOmit;
    factures?: Prisma.FacturesOmit;
    reglements?: Prisma.ReglementsOmit;
    lignesFacture?: Prisma.LignesFactureOmit;
    caisse?: Prisma.CaisseOmit;
    donateurs?: Prisma.DonateursOmit;
    cA?: Prisma.CAOmit;
    cA_Membres?: Prisma.CA_MembresOmit;
    documentation?: Prisma.DocumentationOmit;
    documents?: Prisma.DocumentsOmit;
    contacts?: Prisma.ContactsOmit;
    destinataires?: Prisma.DestinatairesOmit;
    groupes?: Prisma.GroupesOmit;
    associations?: Prisma.AssociationsOmit;
    messages?: Prisma.MessagesOmit;
    devis?: Prisma.DevisOmit;
    lignesDevis?: Prisma.LignesDevisOmit;
    interactions?: Prisma.InteractionsOmit;
};
export type LogLevel = 'info' | 'query' | 'warn' | 'error';
export type LogDefinition = {
    level: LogLevel;
    emit: 'stdout' | 'event';
};
export type CheckIsLogLevel<T> = T extends LogLevel ? T : never;
export type GetLogType<T> = CheckIsLogLevel<T extends LogDefinition ? T['level'] : T>;
export type GetEvents<T extends any[]> = T extends Array<LogLevel | LogDefinition> ? GetLogType<T[number]> : never;
export type QueryEvent = {
    timestamp: Date;
    query: string;
    params: string;
    duration: number;
    target: string;
};
export type LogEvent = {
    timestamp: Date;
    message: string;
    target: string;
};
export type PrismaAction = 'findUnique' | 'findUniqueOrThrow' | 'findMany' | 'findFirst' | 'findFirstOrThrow' | 'create' | 'createMany' | 'createManyAndReturn' | 'update' | 'updateMany' | 'updateManyAndReturn' | 'upsert' | 'delete' | 'deleteMany' | 'executeRaw' | 'queryRaw' | 'aggregate' | 'count' | 'runCommandRaw' | 'findRaw' | 'groupBy';
export type TransactionClient = Omit<DefaultPrismaClient, runtime.ITXClientDenyList>;
