import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type AdressesModel = runtime.Types.Result.DefaultSelection<Prisma.$AdressesPayload>;
export type AggregateAdresses = {
    _count: AdressesCountAggregateOutputType | null;
    _min: AdressesMinAggregateOutputType | null;
    _max: AdressesMaxAggregateOutputType | null;
};
export type AdressesMinAggregateOutputType = {
    PK_UUID: string | null;
    MembreUUID: string | null;
    Adresse1: string | null;
    Adresse2: string | null;
    CP: string | null;
    Ville: string | null;
    Pays: string | null;
};
export type AdressesMaxAggregateOutputType = {
    PK_UUID: string | null;
    MembreUUID: string | null;
    Adresse1: string | null;
    Adresse2: string | null;
    CP: string | null;
    Ville: string | null;
    Pays: string | null;
};
export type AdressesCountAggregateOutputType = {
    PK_UUID: number;
    MembreUUID: number;
    Adresse1: number;
    Adresse2: number;
    CP: number;
    Ville: number;
    Pays: number;
    _all: number;
};
export type AdressesMinAggregateInputType = {
    PK_UUID?: true;
    MembreUUID?: true;
    Adresse1?: true;
    Adresse2?: true;
    CP?: true;
    Ville?: true;
    Pays?: true;
};
export type AdressesMaxAggregateInputType = {
    PK_UUID?: true;
    MembreUUID?: true;
    Adresse1?: true;
    Adresse2?: true;
    CP?: true;
    Ville?: true;
    Pays?: true;
};
export type AdressesCountAggregateInputType = {
    PK_UUID?: true;
    MembreUUID?: true;
    Adresse1?: true;
    Adresse2?: true;
    CP?: true;
    Ville?: true;
    Pays?: true;
    _all?: true;
};
export type AdressesAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.AdressesWhereInput;
    orderBy?: Prisma.AdressesOrderByWithRelationInput | Prisma.AdressesOrderByWithRelationInput[];
    cursor?: Prisma.AdressesWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | AdressesCountAggregateInputType;
    _min?: AdressesMinAggregateInputType;
    _max?: AdressesMaxAggregateInputType;
};
export type GetAdressesAggregateType<T extends AdressesAggregateArgs> = {
    [P in keyof T & keyof AggregateAdresses]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateAdresses[P]> : Prisma.GetScalarType<T[P], AggregateAdresses[P]>;
};
export type AdressesGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.AdressesWhereInput;
    orderBy?: Prisma.AdressesOrderByWithAggregationInput | Prisma.AdressesOrderByWithAggregationInput[];
    by: Prisma.AdressesScalarFieldEnum[] | Prisma.AdressesScalarFieldEnum;
    having?: Prisma.AdressesScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: AdressesCountAggregateInputType | true;
    _min?: AdressesMinAggregateInputType;
    _max?: AdressesMaxAggregateInputType;
};
export type AdressesGroupByOutputType = {
    PK_UUID: string;
    MembreUUID: string | null;
    Adresse1: string;
    Adresse2: string;
    CP: string;
    Ville: string;
    Pays: string;
    _count: AdressesCountAggregateOutputType | null;
    _min: AdressesMinAggregateOutputType | null;
    _max: AdressesMaxAggregateOutputType | null;
};
export type GetAdressesGroupByPayload<T extends AdressesGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<AdressesGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof AdressesGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], AdressesGroupByOutputType[P]> : Prisma.GetScalarType<T[P], AdressesGroupByOutputType[P]>;
}>>;
export type AdressesWhereInput = {
    AND?: Prisma.AdressesWhereInput | Prisma.AdressesWhereInput[];
    OR?: Prisma.AdressesWhereInput[];
    NOT?: Prisma.AdressesWhereInput | Prisma.AdressesWhereInput[];
    PK_UUID?: Prisma.StringFilter<"Adresses"> | string;
    MembreUUID?: Prisma.StringNullableFilter<"Adresses"> | string | null;
    Adresse1?: Prisma.StringFilter<"Adresses"> | string;
    Adresse2?: Prisma.StringFilter<"Adresses"> | string;
    CP?: Prisma.StringFilter<"Adresses"> | string;
    Ville?: Prisma.StringFilter<"Adresses"> | string;
    Pays?: Prisma.StringFilter<"Adresses"> | string;
    oneRegroupement?: Prisma.XOR<Prisma.MembresNullableScalarRelationFilter, Prisma.MembresWhereInput> | null;
};
export type AdressesOrderByWithRelationInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    Adresse1?: Prisma.SortOrder;
    Adresse2?: Prisma.SortOrder;
    CP?: Prisma.SortOrder;
    Ville?: Prisma.SortOrder;
    Pays?: Prisma.SortOrder;
    oneRegroupement?: Prisma.MembresOrderByWithRelationInput;
};
export type AdressesWhereUniqueInput = Prisma.AtLeast<{
    PK_UUID?: string;
    AND?: Prisma.AdressesWhereInput | Prisma.AdressesWhereInput[];
    OR?: Prisma.AdressesWhereInput[];
    NOT?: Prisma.AdressesWhereInput | Prisma.AdressesWhereInput[];
    MembreUUID?: Prisma.StringNullableFilter<"Adresses"> | string | null;
    Adresse1?: Prisma.StringFilter<"Adresses"> | string;
    Adresse2?: Prisma.StringFilter<"Adresses"> | string;
    CP?: Prisma.StringFilter<"Adresses"> | string;
    Ville?: Prisma.StringFilter<"Adresses"> | string;
    Pays?: Prisma.StringFilter<"Adresses"> | string;
    oneRegroupement?: Prisma.XOR<Prisma.MembresNullableScalarRelationFilter, Prisma.MembresWhereInput> | null;
}, "PK_UUID">;
export type AdressesOrderByWithAggregationInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    Adresse1?: Prisma.SortOrder;
    Adresse2?: Prisma.SortOrder;
    CP?: Prisma.SortOrder;
    Ville?: Prisma.SortOrder;
    Pays?: Prisma.SortOrder;
    _count?: Prisma.AdressesCountOrderByAggregateInput;
    _max?: Prisma.AdressesMaxOrderByAggregateInput;
    _min?: Prisma.AdressesMinOrderByAggregateInput;
};
export type AdressesScalarWhereWithAggregatesInput = {
    AND?: Prisma.AdressesScalarWhereWithAggregatesInput | Prisma.AdressesScalarWhereWithAggregatesInput[];
    OR?: Prisma.AdressesScalarWhereWithAggregatesInput[];
    NOT?: Prisma.AdressesScalarWhereWithAggregatesInput | Prisma.AdressesScalarWhereWithAggregatesInput[];
    PK_UUID?: Prisma.StringWithAggregatesFilter<"Adresses"> | string;
    MembreUUID?: Prisma.StringNullableWithAggregatesFilter<"Adresses"> | string | null;
    Adresse1?: Prisma.StringWithAggregatesFilter<"Adresses"> | string;
    Adresse2?: Prisma.StringWithAggregatesFilter<"Adresses"> | string;
    CP?: Prisma.StringWithAggregatesFilter<"Adresses"> | string;
    Ville?: Prisma.StringWithAggregatesFilter<"Adresses"> | string;
    Pays?: Prisma.StringWithAggregatesFilter<"Adresses"> | string;
};
export type AdressesCreateInput = {
    PK_UUID: string;
    Adresse1?: string;
    Adresse2?: string;
    CP?: string;
    Ville?: string;
    Pays?: string;
    oneRegroupement?: Prisma.MembresCreateNestedOneWithoutAllAdressesInput;
};
export type AdressesUncheckedCreateInput = {
    PK_UUID: string;
    MembreUUID?: string | null;
    Adresse1?: string;
    Adresse2?: string;
    CP?: string;
    Ville?: string;
    Pays?: string;
};
export type AdressesUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Adresse1?: Prisma.StringFieldUpdateOperationsInput | string;
    Adresse2?: Prisma.StringFieldUpdateOperationsInput | string;
    CP?: Prisma.StringFieldUpdateOperationsInput | string;
    Ville?: Prisma.StringFieldUpdateOperationsInput | string;
    Pays?: Prisma.StringFieldUpdateOperationsInput | string;
    oneRegroupement?: Prisma.MembresUpdateOneWithoutAllAdressesNestedInput;
};
export type AdressesUncheckedUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Adresse1?: Prisma.StringFieldUpdateOperationsInput | string;
    Adresse2?: Prisma.StringFieldUpdateOperationsInput | string;
    CP?: Prisma.StringFieldUpdateOperationsInput | string;
    Ville?: Prisma.StringFieldUpdateOperationsInput | string;
    Pays?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type AdressesCreateManyInput = {
    PK_UUID: string;
    MembreUUID?: string | null;
    Adresse1?: string;
    Adresse2?: string;
    CP?: string;
    Ville?: string;
    Pays?: string;
};
export type AdressesUpdateManyMutationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Adresse1?: Prisma.StringFieldUpdateOperationsInput | string;
    Adresse2?: Prisma.StringFieldUpdateOperationsInput | string;
    CP?: Prisma.StringFieldUpdateOperationsInput | string;
    Ville?: Prisma.StringFieldUpdateOperationsInput | string;
    Pays?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type AdressesUncheckedUpdateManyInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Adresse1?: Prisma.StringFieldUpdateOperationsInput | string;
    Adresse2?: Prisma.StringFieldUpdateOperationsInput | string;
    CP?: Prisma.StringFieldUpdateOperationsInput | string;
    Ville?: Prisma.StringFieldUpdateOperationsInput | string;
    Pays?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type AdressesCountOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
    Adresse1?: Prisma.SortOrder;
    Adresse2?: Prisma.SortOrder;
    CP?: Prisma.SortOrder;
    Ville?: Prisma.SortOrder;
    Pays?: Prisma.SortOrder;
};
export type AdressesMaxOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
    Adresse1?: Prisma.SortOrder;
    Adresse2?: Prisma.SortOrder;
    CP?: Prisma.SortOrder;
    Ville?: Prisma.SortOrder;
    Pays?: Prisma.SortOrder;
};
export type AdressesMinOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
    Adresse1?: Prisma.SortOrder;
    Adresse2?: Prisma.SortOrder;
    CP?: Prisma.SortOrder;
    Ville?: Prisma.SortOrder;
    Pays?: Prisma.SortOrder;
};
export type AdressesListRelationFilter = {
    every?: Prisma.AdressesWhereInput;
    some?: Prisma.AdressesWhereInput;
    none?: Prisma.AdressesWhereInput;
};
export type AdressesOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type AdressesCreateNestedManyWithoutOneRegroupementInput = {
    create?: Prisma.XOR<Prisma.AdressesCreateWithoutOneRegroupementInput, Prisma.AdressesUncheckedCreateWithoutOneRegroupementInput> | Prisma.AdressesCreateWithoutOneRegroupementInput[] | Prisma.AdressesUncheckedCreateWithoutOneRegroupementInput[];
    connectOrCreate?: Prisma.AdressesCreateOrConnectWithoutOneRegroupementInput | Prisma.AdressesCreateOrConnectWithoutOneRegroupementInput[];
    createMany?: Prisma.AdressesCreateManyOneRegroupementInputEnvelope;
    connect?: Prisma.AdressesWhereUniqueInput | Prisma.AdressesWhereUniqueInput[];
};
export type AdressesUncheckedCreateNestedManyWithoutOneRegroupementInput = {
    create?: Prisma.XOR<Prisma.AdressesCreateWithoutOneRegroupementInput, Prisma.AdressesUncheckedCreateWithoutOneRegroupementInput> | Prisma.AdressesCreateWithoutOneRegroupementInput[] | Prisma.AdressesUncheckedCreateWithoutOneRegroupementInput[];
    connectOrCreate?: Prisma.AdressesCreateOrConnectWithoutOneRegroupementInput | Prisma.AdressesCreateOrConnectWithoutOneRegroupementInput[];
    createMany?: Prisma.AdressesCreateManyOneRegroupementInputEnvelope;
    connect?: Prisma.AdressesWhereUniqueInput | Prisma.AdressesWhereUniqueInput[];
};
export type AdressesUpdateManyWithoutOneRegroupementNestedInput = {
    create?: Prisma.XOR<Prisma.AdressesCreateWithoutOneRegroupementInput, Prisma.AdressesUncheckedCreateWithoutOneRegroupementInput> | Prisma.AdressesCreateWithoutOneRegroupementInput[] | Prisma.AdressesUncheckedCreateWithoutOneRegroupementInput[];
    connectOrCreate?: Prisma.AdressesCreateOrConnectWithoutOneRegroupementInput | Prisma.AdressesCreateOrConnectWithoutOneRegroupementInput[];
    upsert?: Prisma.AdressesUpsertWithWhereUniqueWithoutOneRegroupementInput | Prisma.AdressesUpsertWithWhereUniqueWithoutOneRegroupementInput[];
    createMany?: Prisma.AdressesCreateManyOneRegroupementInputEnvelope;
    set?: Prisma.AdressesWhereUniqueInput | Prisma.AdressesWhereUniqueInput[];
    disconnect?: Prisma.AdressesWhereUniqueInput | Prisma.AdressesWhereUniqueInput[];
    delete?: Prisma.AdressesWhereUniqueInput | Prisma.AdressesWhereUniqueInput[];
    connect?: Prisma.AdressesWhereUniqueInput | Prisma.AdressesWhereUniqueInput[];
    update?: Prisma.AdressesUpdateWithWhereUniqueWithoutOneRegroupementInput | Prisma.AdressesUpdateWithWhereUniqueWithoutOneRegroupementInput[];
    updateMany?: Prisma.AdressesUpdateManyWithWhereWithoutOneRegroupementInput | Prisma.AdressesUpdateManyWithWhereWithoutOneRegroupementInput[];
    deleteMany?: Prisma.AdressesScalarWhereInput | Prisma.AdressesScalarWhereInput[];
};
export type AdressesUncheckedUpdateManyWithoutOneRegroupementNestedInput = {
    create?: Prisma.XOR<Prisma.AdressesCreateWithoutOneRegroupementInput, Prisma.AdressesUncheckedCreateWithoutOneRegroupementInput> | Prisma.AdressesCreateWithoutOneRegroupementInput[] | Prisma.AdressesUncheckedCreateWithoutOneRegroupementInput[];
    connectOrCreate?: Prisma.AdressesCreateOrConnectWithoutOneRegroupementInput | Prisma.AdressesCreateOrConnectWithoutOneRegroupementInput[];
    upsert?: Prisma.AdressesUpsertWithWhereUniqueWithoutOneRegroupementInput | Prisma.AdressesUpsertWithWhereUniqueWithoutOneRegroupementInput[];
    createMany?: Prisma.AdressesCreateManyOneRegroupementInputEnvelope;
    set?: Prisma.AdressesWhereUniqueInput | Prisma.AdressesWhereUniqueInput[];
    disconnect?: Prisma.AdressesWhereUniqueInput | Prisma.AdressesWhereUniqueInput[];
    delete?: Prisma.AdressesWhereUniqueInput | Prisma.AdressesWhereUniqueInput[];
    connect?: Prisma.AdressesWhereUniqueInput | Prisma.AdressesWhereUniqueInput[];
    update?: Prisma.AdressesUpdateWithWhereUniqueWithoutOneRegroupementInput | Prisma.AdressesUpdateWithWhereUniqueWithoutOneRegroupementInput[];
    updateMany?: Prisma.AdressesUpdateManyWithWhereWithoutOneRegroupementInput | Prisma.AdressesUpdateManyWithWhereWithoutOneRegroupementInput[];
    deleteMany?: Prisma.AdressesScalarWhereInput | Prisma.AdressesScalarWhereInput[];
};
export type AdressesCreateWithoutOneRegroupementInput = {
    PK_UUID: string;
    Adresse1?: string;
    Adresse2?: string;
    CP?: string;
    Ville?: string;
    Pays?: string;
};
export type AdressesUncheckedCreateWithoutOneRegroupementInput = {
    PK_UUID: string;
    Adresse1?: string;
    Adresse2?: string;
    CP?: string;
    Ville?: string;
    Pays?: string;
};
export type AdressesCreateOrConnectWithoutOneRegroupementInput = {
    where: Prisma.AdressesWhereUniqueInput;
    create: Prisma.XOR<Prisma.AdressesCreateWithoutOneRegroupementInput, Prisma.AdressesUncheckedCreateWithoutOneRegroupementInput>;
};
export type AdressesCreateManyOneRegroupementInputEnvelope = {
    data: Prisma.AdressesCreateManyOneRegroupementInput | Prisma.AdressesCreateManyOneRegroupementInput[];
    skipDuplicates?: boolean;
};
export type AdressesUpsertWithWhereUniqueWithoutOneRegroupementInput = {
    where: Prisma.AdressesWhereUniqueInput;
    update: Prisma.XOR<Prisma.AdressesUpdateWithoutOneRegroupementInput, Prisma.AdressesUncheckedUpdateWithoutOneRegroupementInput>;
    create: Prisma.XOR<Prisma.AdressesCreateWithoutOneRegroupementInput, Prisma.AdressesUncheckedCreateWithoutOneRegroupementInput>;
};
export type AdressesUpdateWithWhereUniqueWithoutOneRegroupementInput = {
    where: Prisma.AdressesWhereUniqueInput;
    data: Prisma.XOR<Prisma.AdressesUpdateWithoutOneRegroupementInput, Prisma.AdressesUncheckedUpdateWithoutOneRegroupementInput>;
};
export type AdressesUpdateManyWithWhereWithoutOneRegroupementInput = {
    where: Prisma.AdressesScalarWhereInput;
    data: Prisma.XOR<Prisma.AdressesUpdateManyMutationInput, Prisma.AdressesUncheckedUpdateManyWithoutOneRegroupementInput>;
};
export type AdressesScalarWhereInput = {
    AND?: Prisma.AdressesScalarWhereInput | Prisma.AdressesScalarWhereInput[];
    OR?: Prisma.AdressesScalarWhereInput[];
    NOT?: Prisma.AdressesScalarWhereInput | Prisma.AdressesScalarWhereInput[];
    PK_UUID?: Prisma.StringFilter<"Adresses"> | string;
    MembreUUID?: Prisma.StringNullableFilter<"Adresses"> | string | null;
    Adresse1?: Prisma.StringFilter<"Adresses"> | string;
    Adresse2?: Prisma.StringFilter<"Adresses"> | string;
    CP?: Prisma.StringFilter<"Adresses"> | string;
    Ville?: Prisma.StringFilter<"Adresses"> | string;
    Pays?: Prisma.StringFilter<"Adresses"> | string;
};
export type AdressesCreateManyOneRegroupementInput = {
    PK_UUID: string;
    Adresse1?: string;
    Adresse2?: string;
    CP?: string;
    Ville?: string;
    Pays?: string;
};
export type AdressesUpdateWithoutOneRegroupementInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Adresse1?: Prisma.StringFieldUpdateOperationsInput | string;
    Adresse2?: Prisma.StringFieldUpdateOperationsInput | string;
    CP?: Prisma.StringFieldUpdateOperationsInput | string;
    Ville?: Prisma.StringFieldUpdateOperationsInput | string;
    Pays?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type AdressesUncheckedUpdateWithoutOneRegroupementInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Adresse1?: Prisma.StringFieldUpdateOperationsInput | string;
    Adresse2?: Prisma.StringFieldUpdateOperationsInput | string;
    CP?: Prisma.StringFieldUpdateOperationsInput | string;
    Ville?: Prisma.StringFieldUpdateOperationsInput | string;
    Pays?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type AdressesUncheckedUpdateManyWithoutOneRegroupementInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Adresse1?: Prisma.StringFieldUpdateOperationsInput | string;
    Adresse2?: Prisma.StringFieldUpdateOperationsInput | string;
    CP?: Prisma.StringFieldUpdateOperationsInput | string;
    Ville?: Prisma.StringFieldUpdateOperationsInput | string;
    Pays?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type AdressesSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    Adresse1?: boolean;
    Adresse2?: boolean;
    CP?: boolean;
    Ville?: boolean;
    Pays?: boolean;
    oneRegroupement?: boolean | Prisma.Adresses$oneRegroupementArgs<ExtArgs>;
}, ExtArgs["result"]["adresses"]>;
export type AdressesSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    Adresse1?: boolean;
    Adresse2?: boolean;
    CP?: boolean;
    Ville?: boolean;
    Pays?: boolean;
    oneRegroupement?: boolean | Prisma.Adresses$oneRegroupementArgs<ExtArgs>;
}, ExtArgs["result"]["adresses"]>;
export type AdressesSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    Adresse1?: boolean;
    Adresse2?: boolean;
    CP?: boolean;
    Ville?: boolean;
    Pays?: boolean;
    oneRegroupement?: boolean | Prisma.Adresses$oneRegroupementArgs<ExtArgs>;
}, ExtArgs["result"]["adresses"]>;
export type AdressesSelectScalar = {
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    Adresse1?: boolean;
    Adresse2?: boolean;
    CP?: boolean;
    Ville?: boolean;
    Pays?: boolean;
};
export type AdressesOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"PK_UUID" | "MembreUUID" | "Adresse1" | "Adresse2" | "CP" | "Ville" | "Pays", ExtArgs["result"]["adresses"]>;
export type AdressesInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneRegroupement?: boolean | Prisma.Adresses$oneRegroupementArgs<ExtArgs>;
};
export type AdressesIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneRegroupement?: boolean | Prisma.Adresses$oneRegroupementArgs<ExtArgs>;
};
export type AdressesIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneRegroupement?: boolean | Prisma.Adresses$oneRegroupementArgs<ExtArgs>;
};
export type $AdressesPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Adresses";
    objects: {
        oneRegroupement: Prisma.$MembresPayload<ExtArgs> | null;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        PK_UUID: string;
        MembreUUID: string | null;
        Adresse1: string;
        Adresse2: string;
        CP: string;
        Ville: string;
        Pays: string;
    }, ExtArgs["result"]["adresses"]>;
    composites: {};
};
export type AdressesGetPayload<S extends boolean | null | undefined | AdressesDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$AdressesPayload, S>;
export type AdressesCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<AdressesFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: AdressesCountAggregateInputType | true;
};
export interface AdressesDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Adresses'];
        meta: {
            name: 'Adresses';
        };
    };
    findUnique<T extends AdressesFindUniqueArgs>(args: Prisma.SelectSubset<T, AdressesFindUniqueArgs<ExtArgs>>): Prisma.Prisma__AdressesClient<runtime.Types.Result.GetResult<Prisma.$AdressesPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends AdressesFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, AdressesFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__AdressesClient<runtime.Types.Result.GetResult<Prisma.$AdressesPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends AdressesFindFirstArgs>(args?: Prisma.SelectSubset<T, AdressesFindFirstArgs<ExtArgs>>): Prisma.Prisma__AdressesClient<runtime.Types.Result.GetResult<Prisma.$AdressesPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends AdressesFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, AdressesFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__AdressesClient<runtime.Types.Result.GetResult<Prisma.$AdressesPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends AdressesFindManyArgs>(args?: Prisma.SelectSubset<T, AdressesFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$AdressesPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends AdressesCreateArgs>(args: Prisma.SelectSubset<T, AdressesCreateArgs<ExtArgs>>): Prisma.Prisma__AdressesClient<runtime.Types.Result.GetResult<Prisma.$AdressesPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends AdressesCreateManyArgs>(args?: Prisma.SelectSubset<T, AdressesCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends AdressesCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, AdressesCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$AdressesPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends AdressesDeleteArgs>(args: Prisma.SelectSubset<T, AdressesDeleteArgs<ExtArgs>>): Prisma.Prisma__AdressesClient<runtime.Types.Result.GetResult<Prisma.$AdressesPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends AdressesUpdateArgs>(args: Prisma.SelectSubset<T, AdressesUpdateArgs<ExtArgs>>): Prisma.Prisma__AdressesClient<runtime.Types.Result.GetResult<Prisma.$AdressesPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends AdressesDeleteManyArgs>(args?: Prisma.SelectSubset<T, AdressesDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends AdressesUpdateManyArgs>(args: Prisma.SelectSubset<T, AdressesUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends AdressesUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, AdressesUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$AdressesPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends AdressesUpsertArgs>(args: Prisma.SelectSubset<T, AdressesUpsertArgs<ExtArgs>>): Prisma.Prisma__AdressesClient<runtime.Types.Result.GetResult<Prisma.$AdressesPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends AdressesCountArgs>(args?: Prisma.Subset<T, AdressesCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], AdressesCountAggregateOutputType> : number>;
    aggregate<T extends AdressesAggregateArgs>(args: Prisma.Subset<T, AdressesAggregateArgs>): Prisma.PrismaPromise<GetAdressesAggregateType<T>>;
    groupBy<T extends AdressesGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: AdressesGroupByArgs['orderBy'];
    } : {
        orderBy?: AdressesGroupByArgs['orderBy'];
    }, OrderFields extends Prisma.ExcludeUnderscoreKeys<Prisma.Keys<Prisma.MaybeTupleToUnion<T['orderBy']>>>, ByFields extends Prisma.MaybeTupleToUnion<T['by']>, ByValid extends Prisma.Has<ByFields, OrderFields>, HavingFields extends Prisma.GetHavingFields<T['having']>, HavingValid extends Prisma.Has<ByFields, HavingFields>, ByEmpty extends T['by'] extends never[] ? Prisma.True : Prisma.False, InputErrors extends ByEmpty extends Prisma.True ? `Error: "by" must not be empty.` : HavingValid extends Prisma.False ? {
        [P in HavingFields]: P extends ByFields ? never : P extends string ? `Error: Field "${P}" used in "having" needs to be provided in "by".` : [
            Error,
            'Field ',
            P,
            ` in "having" needs to be provided in "by"`
        ];
    }[HavingFields] : 'take' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "take", you also need to provide "orderBy"' : 'skip' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "skip", you also need to provide "orderBy"' : ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, AdressesGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetAdressesGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: AdressesFieldRefs;
}
export interface Prisma__AdressesClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    oneRegroupement<T extends Prisma.Adresses$oneRegroupementArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Adresses$oneRegroupementArgs<ExtArgs>>): Prisma.Prisma__MembresClient<runtime.Types.Result.GetResult<Prisma.$MembresPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface AdressesFieldRefs {
    readonly PK_UUID: Prisma.FieldRef<"Adresses", 'String'>;
    readonly MembreUUID: Prisma.FieldRef<"Adresses", 'String'>;
    readonly Adresse1: Prisma.FieldRef<"Adresses", 'String'>;
    readonly Adresse2: Prisma.FieldRef<"Adresses", 'String'>;
    readonly CP: Prisma.FieldRef<"Adresses", 'String'>;
    readonly Ville: Prisma.FieldRef<"Adresses", 'String'>;
    readonly Pays: Prisma.FieldRef<"Adresses", 'String'>;
}
export type AdressesFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AdressesSelect<ExtArgs> | null;
    omit?: Prisma.AdressesOmit<ExtArgs> | null;
    include?: Prisma.AdressesInclude<ExtArgs> | null;
    where: Prisma.AdressesWhereUniqueInput;
};
export type AdressesFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AdressesSelect<ExtArgs> | null;
    omit?: Prisma.AdressesOmit<ExtArgs> | null;
    include?: Prisma.AdressesInclude<ExtArgs> | null;
    where: Prisma.AdressesWhereUniqueInput;
};
export type AdressesFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AdressesSelect<ExtArgs> | null;
    omit?: Prisma.AdressesOmit<ExtArgs> | null;
    include?: Prisma.AdressesInclude<ExtArgs> | null;
    where?: Prisma.AdressesWhereInput;
    orderBy?: Prisma.AdressesOrderByWithRelationInput | Prisma.AdressesOrderByWithRelationInput[];
    cursor?: Prisma.AdressesWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.AdressesScalarFieldEnum | Prisma.AdressesScalarFieldEnum[];
};
export type AdressesFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AdressesSelect<ExtArgs> | null;
    omit?: Prisma.AdressesOmit<ExtArgs> | null;
    include?: Prisma.AdressesInclude<ExtArgs> | null;
    where?: Prisma.AdressesWhereInput;
    orderBy?: Prisma.AdressesOrderByWithRelationInput | Prisma.AdressesOrderByWithRelationInput[];
    cursor?: Prisma.AdressesWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.AdressesScalarFieldEnum | Prisma.AdressesScalarFieldEnum[];
};
export type AdressesFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AdressesSelect<ExtArgs> | null;
    omit?: Prisma.AdressesOmit<ExtArgs> | null;
    include?: Prisma.AdressesInclude<ExtArgs> | null;
    where?: Prisma.AdressesWhereInput;
    orderBy?: Prisma.AdressesOrderByWithRelationInput | Prisma.AdressesOrderByWithRelationInput[];
    cursor?: Prisma.AdressesWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.AdressesScalarFieldEnum | Prisma.AdressesScalarFieldEnum[];
};
export type AdressesCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AdressesSelect<ExtArgs> | null;
    omit?: Prisma.AdressesOmit<ExtArgs> | null;
    include?: Prisma.AdressesInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.AdressesCreateInput, Prisma.AdressesUncheckedCreateInput>;
};
export type AdressesCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.AdressesCreateManyInput | Prisma.AdressesCreateManyInput[];
    skipDuplicates?: boolean;
};
export type AdressesCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AdressesSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.AdressesOmit<ExtArgs> | null;
    data: Prisma.AdressesCreateManyInput | Prisma.AdressesCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.AdressesIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type AdressesUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AdressesSelect<ExtArgs> | null;
    omit?: Prisma.AdressesOmit<ExtArgs> | null;
    include?: Prisma.AdressesInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.AdressesUpdateInput, Prisma.AdressesUncheckedUpdateInput>;
    where: Prisma.AdressesWhereUniqueInput;
};
export type AdressesUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.AdressesUpdateManyMutationInput, Prisma.AdressesUncheckedUpdateManyInput>;
    where?: Prisma.AdressesWhereInput;
    limit?: number;
};
export type AdressesUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AdressesSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.AdressesOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.AdressesUpdateManyMutationInput, Prisma.AdressesUncheckedUpdateManyInput>;
    where?: Prisma.AdressesWhereInput;
    limit?: number;
    include?: Prisma.AdressesIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type AdressesUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AdressesSelect<ExtArgs> | null;
    omit?: Prisma.AdressesOmit<ExtArgs> | null;
    include?: Prisma.AdressesInclude<ExtArgs> | null;
    where: Prisma.AdressesWhereUniqueInput;
    create: Prisma.XOR<Prisma.AdressesCreateInput, Prisma.AdressesUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.AdressesUpdateInput, Prisma.AdressesUncheckedUpdateInput>;
};
export type AdressesDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AdressesSelect<ExtArgs> | null;
    omit?: Prisma.AdressesOmit<ExtArgs> | null;
    include?: Prisma.AdressesInclude<ExtArgs> | null;
    where: Prisma.AdressesWhereUniqueInput;
};
export type AdressesDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.AdressesWhereInput;
    limit?: number;
};
export type Adresses$oneRegroupementArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MembresSelect<ExtArgs> | null;
    omit?: Prisma.MembresOmit<ExtArgs> | null;
    include?: Prisma.MembresInclude<ExtArgs> | null;
    where?: Prisma.MembresWhereInput;
};
export type AdressesDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AdressesSelect<ExtArgs> | null;
    omit?: Prisma.AdressesOmit<ExtArgs> | null;
    include?: Prisma.AdressesInclude<ExtArgs> | null;
};
