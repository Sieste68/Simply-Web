import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type CA_MembresModel = runtime.Types.Result.DefaultSelection<Prisma.$CA_MembresPayload>;
export type AggregateCA_Membres = {
    _count: CA_MembresCountAggregateOutputType | null;
    _min: CA_MembresMinAggregateOutputType | null;
    _max: CA_MembresMaxAggregateOutputType | null;
};
export type CA_MembresMinAggregateOutputType = {
    PK_UUID: string | null;
    CA_UUID: string | null;
    Civilite: string | null;
    Nom: string | null;
    Prenom: string | null;
    Fonction: string | null;
    MembreUUID: string | null;
};
export type CA_MembresMaxAggregateOutputType = {
    PK_UUID: string | null;
    CA_UUID: string | null;
    Civilite: string | null;
    Nom: string | null;
    Prenom: string | null;
    Fonction: string | null;
    MembreUUID: string | null;
};
export type CA_MembresCountAggregateOutputType = {
    PK_UUID: number;
    CA_UUID: number;
    Civilite: number;
    Nom: number;
    Prenom: number;
    Fonction: number;
    MembreUUID: number;
    _all: number;
};
export type CA_MembresMinAggregateInputType = {
    PK_UUID?: true;
    CA_UUID?: true;
    Civilite?: true;
    Nom?: true;
    Prenom?: true;
    Fonction?: true;
    MembreUUID?: true;
};
export type CA_MembresMaxAggregateInputType = {
    PK_UUID?: true;
    CA_UUID?: true;
    Civilite?: true;
    Nom?: true;
    Prenom?: true;
    Fonction?: true;
    MembreUUID?: true;
};
export type CA_MembresCountAggregateInputType = {
    PK_UUID?: true;
    CA_UUID?: true;
    Civilite?: true;
    Nom?: true;
    Prenom?: true;
    Fonction?: true;
    MembreUUID?: true;
    _all?: true;
};
export type CA_MembresAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.CA_MembresWhereInput;
    orderBy?: Prisma.CA_MembresOrderByWithRelationInput | Prisma.CA_MembresOrderByWithRelationInput[];
    cursor?: Prisma.CA_MembresWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | CA_MembresCountAggregateInputType;
    _min?: CA_MembresMinAggregateInputType;
    _max?: CA_MembresMaxAggregateInputType;
};
export type GetCA_MembresAggregateType<T extends CA_MembresAggregateArgs> = {
    [P in keyof T & keyof AggregateCA_Membres]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateCA_Membres[P]> : Prisma.GetScalarType<T[P], AggregateCA_Membres[P]>;
};
export type CA_MembresGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.CA_MembresWhereInput;
    orderBy?: Prisma.CA_MembresOrderByWithAggregationInput | Prisma.CA_MembresOrderByWithAggregationInput[];
    by: Prisma.CA_MembresScalarFieldEnum[] | Prisma.CA_MembresScalarFieldEnum;
    having?: Prisma.CA_MembresScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: CA_MembresCountAggregateInputType | true;
    _min?: CA_MembresMinAggregateInputType;
    _max?: CA_MembresMaxAggregateInputType;
};
export type CA_MembresGroupByOutputType = {
    PK_UUID: string;
    CA_UUID: string | null;
    Civilite: string | null;
    Nom: string | null;
    Prenom: string | null;
    Fonction: string | null;
    MembreUUID: string | null;
    _count: CA_MembresCountAggregateOutputType | null;
    _min: CA_MembresMinAggregateOutputType | null;
    _max: CA_MembresMaxAggregateOutputType | null;
};
export type GetCA_MembresGroupByPayload<T extends CA_MembresGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<CA_MembresGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof CA_MembresGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], CA_MembresGroupByOutputType[P]> : Prisma.GetScalarType<T[P], CA_MembresGroupByOutputType[P]>;
}>>;
export type CA_MembresWhereInput = {
    AND?: Prisma.CA_MembresWhereInput | Prisma.CA_MembresWhereInput[];
    OR?: Prisma.CA_MembresWhereInput[];
    NOT?: Prisma.CA_MembresWhereInput | Prisma.CA_MembresWhereInput[];
    PK_UUID?: Prisma.StringFilter<"CA_Membres"> | string;
    CA_UUID?: Prisma.StringNullableFilter<"CA_Membres"> | string | null;
    Civilite?: Prisma.StringNullableFilter<"CA_Membres"> | string | null;
    Nom?: Prisma.StringNullableFilter<"CA_Membres"> | string | null;
    Prenom?: Prisma.StringNullableFilter<"CA_Membres"> | string | null;
    Fonction?: Prisma.StringNullableFilter<"CA_Membres"> | string | null;
    MembreUUID?: Prisma.StringNullableFilter<"CA_Membres"> | string | null;
    oneCA?: Prisma.XOR<Prisma.CANullableScalarRelationFilter, Prisma.CAWhereInput> | null;
};
export type CA_MembresOrderByWithRelationInput = {
    PK_UUID?: Prisma.SortOrder;
    CA_UUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    Civilite?: Prisma.SortOrderInput | Prisma.SortOrder;
    Nom?: Prisma.SortOrderInput | Prisma.SortOrder;
    Prenom?: Prisma.SortOrderInput | Prisma.SortOrder;
    Fonction?: Prisma.SortOrderInput | Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    oneCA?: Prisma.CAOrderByWithRelationInput;
};
export type CA_MembresWhereUniqueInput = Prisma.AtLeast<{
    PK_UUID?: string;
    AND?: Prisma.CA_MembresWhereInput | Prisma.CA_MembresWhereInput[];
    OR?: Prisma.CA_MembresWhereInput[];
    NOT?: Prisma.CA_MembresWhereInput | Prisma.CA_MembresWhereInput[];
    CA_UUID?: Prisma.StringNullableFilter<"CA_Membres"> | string | null;
    Civilite?: Prisma.StringNullableFilter<"CA_Membres"> | string | null;
    Nom?: Prisma.StringNullableFilter<"CA_Membres"> | string | null;
    Prenom?: Prisma.StringNullableFilter<"CA_Membres"> | string | null;
    Fonction?: Prisma.StringNullableFilter<"CA_Membres"> | string | null;
    MembreUUID?: Prisma.StringNullableFilter<"CA_Membres"> | string | null;
    oneCA?: Prisma.XOR<Prisma.CANullableScalarRelationFilter, Prisma.CAWhereInput> | null;
}, "PK_UUID">;
export type CA_MembresOrderByWithAggregationInput = {
    PK_UUID?: Prisma.SortOrder;
    CA_UUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    Civilite?: Prisma.SortOrderInput | Prisma.SortOrder;
    Nom?: Prisma.SortOrderInput | Prisma.SortOrder;
    Prenom?: Prisma.SortOrderInput | Prisma.SortOrder;
    Fonction?: Prisma.SortOrderInput | Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    _count?: Prisma.CA_MembresCountOrderByAggregateInput;
    _max?: Prisma.CA_MembresMaxOrderByAggregateInput;
    _min?: Prisma.CA_MembresMinOrderByAggregateInput;
};
export type CA_MembresScalarWhereWithAggregatesInput = {
    AND?: Prisma.CA_MembresScalarWhereWithAggregatesInput | Prisma.CA_MembresScalarWhereWithAggregatesInput[];
    OR?: Prisma.CA_MembresScalarWhereWithAggregatesInput[];
    NOT?: Prisma.CA_MembresScalarWhereWithAggregatesInput | Prisma.CA_MembresScalarWhereWithAggregatesInput[];
    PK_UUID?: Prisma.StringWithAggregatesFilter<"CA_Membres"> | string;
    CA_UUID?: Prisma.StringNullableWithAggregatesFilter<"CA_Membres"> | string | null;
    Civilite?: Prisma.StringNullableWithAggregatesFilter<"CA_Membres"> | string | null;
    Nom?: Prisma.StringNullableWithAggregatesFilter<"CA_Membres"> | string | null;
    Prenom?: Prisma.StringNullableWithAggregatesFilter<"CA_Membres"> | string | null;
    Fonction?: Prisma.StringNullableWithAggregatesFilter<"CA_Membres"> | string | null;
    MembreUUID?: Prisma.StringNullableWithAggregatesFilter<"CA_Membres"> | string | null;
};
export type CA_MembresCreateInput = {
    PK_UUID: string;
    Civilite?: string | null;
    Nom?: string | null;
    Prenom?: string | null;
    Fonction?: string | null;
    MembreUUID?: string | null;
    oneCA?: Prisma.CACreateNestedOneWithoutAllMembresCAInput;
};
export type CA_MembresUncheckedCreateInput = {
    PK_UUID: string;
    CA_UUID?: string | null;
    Civilite?: string | null;
    Nom?: string | null;
    Prenom?: string | null;
    Fonction?: string | null;
    MembreUUID?: string | null;
};
export type CA_MembresUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Civilite?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Nom?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Prenom?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Fonction?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    oneCA?: Prisma.CAUpdateOneWithoutAllMembresCANestedInput;
};
export type CA_MembresUncheckedUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    CA_UUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Civilite?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Nom?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Prenom?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Fonction?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type CA_MembresCreateManyInput = {
    PK_UUID: string;
    CA_UUID?: string | null;
    Civilite?: string | null;
    Nom?: string | null;
    Prenom?: string | null;
    Fonction?: string | null;
    MembreUUID?: string | null;
};
export type CA_MembresUpdateManyMutationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Civilite?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Nom?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Prenom?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Fonction?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type CA_MembresUncheckedUpdateManyInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    CA_UUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Civilite?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Nom?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Prenom?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Fonction?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type CA_MembresListRelationFilter = {
    every?: Prisma.CA_MembresWhereInput;
    some?: Prisma.CA_MembresWhereInput;
    none?: Prisma.CA_MembresWhereInput;
};
export type CA_MembresOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type CA_MembresCountOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    CA_UUID?: Prisma.SortOrder;
    Civilite?: Prisma.SortOrder;
    Nom?: Prisma.SortOrder;
    Prenom?: Prisma.SortOrder;
    Fonction?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
};
export type CA_MembresMaxOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    CA_UUID?: Prisma.SortOrder;
    Civilite?: Prisma.SortOrder;
    Nom?: Prisma.SortOrder;
    Prenom?: Prisma.SortOrder;
    Fonction?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
};
export type CA_MembresMinOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    CA_UUID?: Prisma.SortOrder;
    Civilite?: Prisma.SortOrder;
    Nom?: Prisma.SortOrder;
    Prenom?: Prisma.SortOrder;
    Fonction?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
};
export type CA_MembresCreateNestedManyWithoutOneCAInput = {
    create?: Prisma.XOR<Prisma.CA_MembresCreateWithoutOneCAInput, Prisma.CA_MembresUncheckedCreateWithoutOneCAInput> | Prisma.CA_MembresCreateWithoutOneCAInput[] | Prisma.CA_MembresUncheckedCreateWithoutOneCAInput[];
    connectOrCreate?: Prisma.CA_MembresCreateOrConnectWithoutOneCAInput | Prisma.CA_MembresCreateOrConnectWithoutOneCAInput[];
    createMany?: Prisma.CA_MembresCreateManyOneCAInputEnvelope;
    connect?: Prisma.CA_MembresWhereUniqueInput | Prisma.CA_MembresWhereUniqueInput[];
};
export type CA_MembresUncheckedCreateNestedManyWithoutOneCAInput = {
    create?: Prisma.XOR<Prisma.CA_MembresCreateWithoutOneCAInput, Prisma.CA_MembresUncheckedCreateWithoutOneCAInput> | Prisma.CA_MembresCreateWithoutOneCAInput[] | Prisma.CA_MembresUncheckedCreateWithoutOneCAInput[];
    connectOrCreate?: Prisma.CA_MembresCreateOrConnectWithoutOneCAInput | Prisma.CA_MembresCreateOrConnectWithoutOneCAInput[];
    createMany?: Prisma.CA_MembresCreateManyOneCAInputEnvelope;
    connect?: Prisma.CA_MembresWhereUniqueInput | Prisma.CA_MembresWhereUniqueInput[];
};
export type CA_MembresUpdateManyWithoutOneCANestedInput = {
    create?: Prisma.XOR<Prisma.CA_MembresCreateWithoutOneCAInput, Prisma.CA_MembresUncheckedCreateWithoutOneCAInput> | Prisma.CA_MembresCreateWithoutOneCAInput[] | Prisma.CA_MembresUncheckedCreateWithoutOneCAInput[];
    connectOrCreate?: Prisma.CA_MembresCreateOrConnectWithoutOneCAInput | Prisma.CA_MembresCreateOrConnectWithoutOneCAInput[];
    upsert?: Prisma.CA_MembresUpsertWithWhereUniqueWithoutOneCAInput | Prisma.CA_MembresUpsertWithWhereUniqueWithoutOneCAInput[];
    createMany?: Prisma.CA_MembresCreateManyOneCAInputEnvelope;
    set?: Prisma.CA_MembresWhereUniqueInput | Prisma.CA_MembresWhereUniqueInput[];
    disconnect?: Prisma.CA_MembresWhereUniqueInput | Prisma.CA_MembresWhereUniqueInput[];
    delete?: Prisma.CA_MembresWhereUniqueInput | Prisma.CA_MembresWhereUniqueInput[];
    connect?: Prisma.CA_MembresWhereUniqueInput | Prisma.CA_MembresWhereUniqueInput[];
    update?: Prisma.CA_MembresUpdateWithWhereUniqueWithoutOneCAInput | Prisma.CA_MembresUpdateWithWhereUniqueWithoutOneCAInput[];
    updateMany?: Prisma.CA_MembresUpdateManyWithWhereWithoutOneCAInput | Prisma.CA_MembresUpdateManyWithWhereWithoutOneCAInput[];
    deleteMany?: Prisma.CA_MembresScalarWhereInput | Prisma.CA_MembresScalarWhereInput[];
};
export type CA_MembresUncheckedUpdateManyWithoutOneCANestedInput = {
    create?: Prisma.XOR<Prisma.CA_MembresCreateWithoutOneCAInput, Prisma.CA_MembresUncheckedCreateWithoutOneCAInput> | Prisma.CA_MembresCreateWithoutOneCAInput[] | Prisma.CA_MembresUncheckedCreateWithoutOneCAInput[];
    connectOrCreate?: Prisma.CA_MembresCreateOrConnectWithoutOneCAInput | Prisma.CA_MembresCreateOrConnectWithoutOneCAInput[];
    upsert?: Prisma.CA_MembresUpsertWithWhereUniqueWithoutOneCAInput | Prisma.CA_MembresUpsertWithWhereUniqueWithoutOneCAInput[];
    createMany?: Prisma.CA_MembresCreateManyOneCAInputEnvelope;
    set?: Prisma.CA_MembresWhereUniqueInput | Prisma.CA_MembresWhereUniqueInput[];
    disconnect?: Prisma.CA_MembresWhereUniqueInput | Prisma.CA_MembresWhereUniqueInput[];
    delete?: Prisma.CA_MembresWhereUniqueInput | Prisma.CA_MembresWhereUniqueInput[];
    connect?: Prisma.CA_MembresWhereUniqueInput | Prisma.CA_MembresWhereUniqueInput[];
    update?: Prisma.CA_MembresUpdateWithWhereUniqueWithoutOneCAInput | Prisma.CA_MembresUpdateWithWhereUniqueWithoutOneCAInput[];
    updateMany?: Prisma.CA_MembresUpdateManyWithWhereWithoutOneCAInput | Prisma.CA_MembresUpdateManyWithWhereWithoutOneCAInput[];
    deleteMany?: Prisma.CA_MembresScalarWhereInput | Prisma.CA_MembresScalarWhereInput[];
};
export type CA_MembresCreateWithoutOneCAInput = {
    PK_UUID: string;
    Civilite?: string | null;
    Nom?: string | null;
    Prenom?: string | null;
    Fonction?: string | null;
    MembreUUID?: string | null;
};
export type CA_MembresUncheckedCreateWithoutOneCAInput = {
    PK_UUID: string;
    Civilite?: string | null;
    Nom?: string | null;
    Prenom?: string | null;
    Fonction?: string | null;
    MembreUUID?: string | null;
};
export type CA_MembresCreateOrConnectWithoutOneCAInput = {
    where: Prisma.CA_MembresWhereUniqueInput;
    create: Prisma.XOR<Prisma.CA_MembresCreateWithoutOneCAInput, Prisma.CA_MembresUncheckedCreateWithoutOneCAInput>;
};
export type CA_MembresCreateManyOneCAInputEnvelope = {
    data: Prisma.CA_MembresCreateManyOneCAInput | Prisma.CA_MembresCreateManyOneCAInput[];
    skipDuplicates?: boolean;
};
export type CA_MembresUpsertWithWhereUniqueWithoutOneCAInput = {
    where: Prisma.CA_MembresWhereUniqueInput;
    update: Prisma.XOR<Prisma.CA_MembresUpdateWithoutOneCAInput, Prisma.CA_MembresUncheckedUpdateWithoutOneCAInput>;
    create: Prisma.XOR<Prisma.CA_MembresCreateWithoutOneCAInput, Prisma.CA_MembresUncheckedCreateWithoutOneCAInput>;
};
export type CA_MembresUpdateWithWhereUniqueWithoutOneCAInput = {
    where: Prisma.CA_MembresWhereUniqueInput;
    data: Prisma.XOR<Prisma.CA_MembresUpdateWithoutOneCAInput, Prisma.CA_MembresUncheckedUpdateWithoutOneCAInput>;
};
export type CA_MembresUpdateManyWithWhereWithoutOneCAInput = {
    where: Prisma.CA_MembresScalarWhereInput;
    data: Prisma.XOR<Prisma.CA_MembresUpdateManyMutationInput, Prisma.CA_MembresUncheckedUpdateManyWithoutOneCAInput>;
};
export type CA_MembresScalarWhereInput = {
    AND?: Prisma.CA_MembresScalarWhereInput | Prisma.CA_MembresScalarWhereInput[];
    OR?: Prisma.CA_MembresScalarWhereInput[];
    NOT?: Prisma.CA_MembresScalarWhereInput | Prisma.CA_MembresScalarWhereInput[];
    PK_UUID?: Prisma.StringFilter<"CA_Membres"> | string;
    CA_UUID?: Prisma.StringNullableFilter<"CA_Membres"> | string | null;
    Civilite?: Prisma.StringNullableFilter<"CA_Membres"> | string | null;
    Nom?: Prisma.StringNullableFilter<"CA_Membres"> | string | null;
    Prenom?: Prisma.StringNullableFilter<"CA_Membres"> | string | null;
    Fonction?: Prisma.StringNullableFilter<"CA_Membres"> | string | null;
    MembreUUID?: Prisma.StringNullableFilter<"CA_Membres"> | string | null;
};
export type CA_MembresCreateManyOneCAInput = {
    PK_UUID: string;
    Civilite?: string | null;
    Nom?: string | null;
    Prenom?: string | null;
    Fonction?: string | null;
    MembreUUID?: string | null;
};
export type CA_MembresUpdateWithoutOneCAInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Civilite?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Nom?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Prenom?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Fonction?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type CA_MembresUncheckedUpdateWithoutOneCAInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Civilite?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Nom?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Prenom?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Fonction?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type CA_MembresUncheckedUpdateManyWithoutOneCAInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Civilite?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Nom?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Prenom?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Fonction?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type CA_MembresSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    CA_UUID?: boolean;
    Civilite?: boolean;
    Nom?: boolean;
    Prenom?: boolean;
    Fonction?: boolean;
    MembreUUID?: boolean;
    oneCA?: boolean | Prisma.CA_Membres$oneCAArgs<ExtArgs>;
}, ExtArgs["result"]["cA_Membres"]>;
export type CA_MembresSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    CA_UUID?: boolean;
    Civilite?: boolean;
    Nom?: boolean;
    Prenom?: boolean;
    Fonction?: boolean;
    MembreUUID?: boolean;
    oneCA?: boolean | Prisma.CA_Membres$oneCAArgs<ExtArgs>;
}, ExtArgs["result"]["cA_Membres"]>;
export type CA_MembresSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    CA_UUID?: boolean;
    Civilite?: boolean;
    Nom?: boolean;
    Prenom?: boolean;
    Fonction?: boolean;
    MembreUUID?: boolean;
    oneCA?: boolean | Prisma.CA_Membres$oneCAArgs<ExtArgs>;
}, ExtArgs["result"]["cA_Membres"]>;
export type CA_MembresSelectScalar = {
    PK_UUID?: boolean;
    CA_UUID?: boolean;
    Civilite?: boolean;
    Nom?: boolean;
    Prenom?: boolean;
    Fonction?: boolean;
    MembreUUID?: boolean;
};
export type CA_MembresOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"PK_UUID" | "CA_UUID" | "Civilite" | "Nom" | "Prenom" | "Fonction" | "MembreUUID", ExtArgs["result"]["cA_Membres"]>;
export type CA_MembresInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneCA?: boolean | Prisma.CA_Membres$oneCAArgs<ExtArgs>;
};
export type CA_MembresIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneCA?: boolean | Prisma.CA_Membres$oneCAArgs<ExtArgs>;
};
export type CA_MembresIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneCA?: boolean | Prisma.CA_Membres$oneCAArgs<ExtArgs>;
};
export type $CA_MembresPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "CA_Membres";
    objects: {
        oneCA: Prisma.$CAPayload<ExtArgs> | null;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        PK_UUID: string;
        CA_UUID: string | null;
        Civilite: string | null;
        Nom: string | null;
        Prenom: string | null;
        Fonction: string | null;
        MembreUUID: string | null;
    }, ExtArgs["result"]["cA_Membres"]>;
    composites: {};
};
export type CA_MembresGetPayload<S extends boolean | null | undefined | CA_MembresDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$CA_MembresPayload, S>;
export type CA_MembresCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<CA_MembresFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: CA_MembresCountAggregateInputType | true;
};
export interface CA_MembresDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['CA_Membres'];
        meta: {
            name: 'CA_Membres';
        };
    };
    findUnique<T extends CA_MembresFindUniqueArgs>(args: Prisma.SelectSubset<T, CA_MembresFindUniqueArgs<ExtArgs>>): Prisma.Prisma__CA_MembresClient<runtime.Types.Result.GetResult<Prisma.$CA_MembresPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends CA_MembresFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, CA_MembresFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__CA_MembresClient<runtime.Types.Result.GetResult<Prisma.$CA_MembresPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends CA_MembresFindFirstArgs>(args?: Prisma.SelectSubset<T, CA_MembresFindFirstArgs<ExtArgs>>): Prisma.Prisma__CA_MembresClient<runtime.Types.Result.GetResult<Prisma.$CA_MembresPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends CA_MembresFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, CA_MembresFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__CA_MembresClient<runtime.Types.Result.GetResult<Prisma.$CA_MembresPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends CA_MembresFindManyArgs>(args?: Prisma.SelectSubset<T, CA_MembresFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$CA_MembresPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends CA_MembresCreateArgs>(args: Prisma.SelectSubset<T, CA_MembresCreateArgs<ExtArgs>>): Prisma.Prisma__CA_MembresClient<runtime.Types.Result.GetResult<Prisma.$CA_MembresPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends CA_MembresCreateManyArgs>(args?: Prisma.SelectSubset<T, CA_MembresCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends CA_MembresCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, CA_MembresCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$CA_MembresPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends CA_MembresDeleteArgs>(args: Prisma.SelectSubset<T, CA_MembresDeleteArgs<ExtArgs>>): Prisma.Prisma__CA_MembresClient<runtime.Types.Result.GetResult<Prisma.$CA_MembresPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends CA_MembresUpdateArgs>(args: Prisma.SelectSubset<T, CA_MembresUpdateArgs<ExtArgs>>): Prisma.Prisma__CA_MembresClient<runtime.Types.Result.GetResult<Prisma.$CA_MembresPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends CA_MembresDeleteManyArgs>(args?: Prisma.SelectSubset<T, CA_MembresDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends CA_MembresUpdateManyArgs>(args: Prisma.SelectSubset<T, CA_MembresUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends CA_MembresUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, CA_MembresUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$CA_MembresPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends CA_MembresUpsertArgs>(args: Prisma.SelectSubset<T, CA_MembresUpsertArgs<ExtArgs>>): Prisma.Prisma__CA_MembresClient<runtime.Types.Result.GetResult<Prisma.$CA_MembresPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends CA_MembresCountArgs>(args?: Prisma.Subset<T, CA_MembresCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], CA_MembresCountAggregateOutputType> : number>;
    aggregate<T extends CA_MembresAggregateArgs>(args: Prisma.Subset<T, CA_MembresAggregateArgs>): Prisma.PrismaPromise<GetCA_MembresAggregateType<T>>;
    groupBy<T extends CA_MembresGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: CA_MembresGroupByArgs['orderBy'];
    } : {
        orderBy?: CA_MembresGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, CA_MembresGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetCA_MembresGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: CA_MembresFieldRefs;
}
export interface Prisma__CA_MembresClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    oneCA<T extends Prisma.CA_Membres$oneCAArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.CA_Membres$oneCAArgs<ExtArgs>>): Prisma.Prisma__CAClient<runtime.Types.Result.GetResult<Prisma.$CAPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface CA_MembresFieldRefs {
    readonly PK_UUID: Prisma.FieldRef<"CA_Membres", 'String'>;
    readonly CA_UUID: Prisma.FieldRef<"CA_Membres", 'String'>;
    readonly Civilite: Prisma.FieldRef<"CA_Membres", 'String'>;
    readonly Nom: Prisma.FieldRef<"CA_Membres", 'String'>;
    readonly Prenom: Prisma.FieldRef<"CA_Membres", 'String'>;
    readonly Fonction: Prisma.FieldRef<"CA_Membres", 'String'>;
    readonly MembreUUID: Prisma.FieldRef<"CA_Membres", 'String'>;
}
export type CA_MembresFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CA_MembresSelect<ExtArgs> | null;
    omit?: Prisma.CA_MembresOmit<ExtArgs> | null;
    include?: Prisma.CA_MembresInclude<ExtArgs> | null;
    where: Prisma.CA_MembresWhereUniqueInput;
};
export type CA_MembresFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CA_MembresSelect<ExtArgs> | null;
    omit?: Prisma.CA_MembresOmit<ExtArgs> | null;
    include?: Prisma.CA_MembresInclude<ExtArgs> | null;
    where: Prisma.CA_MembresWhereUniqueInput;
};
export type CA_MembresFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CA_MembresSelect<ExtArgs> | null;
    omit?: Prisma.CA_MembresOmit<ExtArgs> | null;
    include?: Prisma.CA_MembresInclude<ExtArgs> | null;
    where?: Prisma.CA_MembresWhereInput;
    orderBy?: Prisma.CA_MembresOrderByWithRelationInput | Prisma.CA_MembresOrderByWithRelationInput[];
    cursor?: Prisma.CA_MembresWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.CA_MembresScalarFieldEnum | Prisma.CA_MembresScalarFieldEnum[];
};
export type CA_MembresFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CA_MembresSelect<ExtArgs> | null;
    omit?: Prisma.CA_MembresOmit<ExtArgs> | null;
    include?: Prisma.CA_MembresInclude<ExtArgs> | null;
    where?: Prisma.CA_MembresWhereInput;
    orderBy?: Prisma.CA_MembresOrderByWithRelationInput | Prisma.CA_MembresOrderByWithRelationInput[];
    cursor?: Prisma.CA_MembresWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.CA_MembresScalarFieldEnum | Prisma.CA_MembresScalarFieldEnum[];
};
export type CA_MembresFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CA_MembresSelect<ExtArgs> | null;
    omit?: Prisma.CA_MembresOmit<ExtArgs> | null;
    include?: Prisma.CA_MembresInclude<ExtArgs> | null;
    where?: Prisma.CA_MembresWhereInput;
    orderBy?: Prisma.CA_MembresOrderByWithRelationInput | Prisma.CA_MembresOrderByWithRelationInput[];
    cursor?: Prisma.CA_MembresWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.CA_MembresScalarFieldEnum | Prisma.CA_MembresScalarFieldEnum[];
};
export type CA_MembresCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CA_MembresSelect<ExtArgs> | null;
    omit?: Prisma.CA_MembresOmit<ExtArgs> | null;
    include?: Prisma.CA_MembresInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.CA_MembresCreateInput, Prisma.CA_MembresUncheckedCreateInput>;
};
export type CA_MembresCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.CA_MembresCreateManyInput | Prisma.CA_MembresCreateManyInput[];
    skipDuplicates?: boolean;
};
export type CA_MembresCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CA_MembresSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.CA_MembresOmit<ExtArgs> | null;
    data: Prisma.CA_MembresCreateManyInput | Prisma.CA_MembresCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.CA_MembresIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type CA_MembresUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CA_MembresSelect<ExtArgs> | null;
    omit?: Prisma.CA_MembresOmit<ExtArgs> | null;
    include?: Prisma.CA_MembresInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.CA_MembresUpdateInput, Prisma.CA_MembresUncheckedUpdateInput>;
    where: Prisma.CA_MembresWhereUniqueInput;
};
export type CA_MembresUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.CA_MembresUpdateManyMutationInput, Prisma.CA_MembresUncheckedUpdateManyInput>;
    where?: Prisma.CA_MembresWhereInput;
    limit?: number;
};
export type CA_MembresUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CA_MembresSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.CA_MembresOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.CA_MembresUpdateManyMutationInput, Prisma.CA_MembresUncheckedUpdateManyInput>;
    where?: Prisma.CA_MembresWhereInput;
    limit?: number;
    include?: Prisma.CA_MembresIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type CA_MembresUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CA_MembresSelect<ExtArgs> | null;
    omit?: Prisma.CA_MembresOmit<ExtArgs> | null;
    include?: Prisma.CA_MembresInclude<ExtArgs> | null;
    where: Prisma.CA_MembresWhereUniqueInput;
    create: Prisma.XOR<Prisma.CA_MembresCreateInput, Prisma.CA_MembresUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.CA_MembresUpdateInput, Prisma.CA_MembresUncheckedUpdateInput>;
};
export type CA_MembresDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CA_MembresSelect<ExtArgs> | null;
    omit?: Prisma.CA_MembresOmit<ExtArgs> | null;
    include?: Prisma.CA_MembresInclude<ExtArgs> | null;
    where: Prisma.CA_MembresWhereUniqueInput;
};
export type CA_MembresDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.CA_MembresWhereInput;
    limit?: number;
};
export type CA_Membres$oneCAArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CASelect<ExtArgs> | null;
    omit?: Prisma.CAOmit<ExtArgs> | null;
    include?: Prisma.CAInclude<ExtArgs> | null;
    where?: Prisma.CAWhereInput;
};
export type CA_MembresDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.CA_MembresSelect<ExtArgs> | null;
    omit?: Prisma.CA_MembresOmit<ExtArgs> | null;
    include?: Prisma.CA_MembresInclude<ExtArgs> | null;
};
