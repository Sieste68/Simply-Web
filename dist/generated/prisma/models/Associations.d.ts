import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type AssociationsModel = runtime.Types.Result.DefaultSelection<Prisma.$AssociationsPayload>;
export type AggregateAssociations = {
    _count: AssociationsCountAggregateOutputType | null;
    _min: AssociationsMinAggregateOutputType | null;
    _max: AssociationsMaxAggregateOutputType | null;
};
export type AssociationsMinAggregateOutputType = {
    PK_UUID: string | null;
    MembreUUID: string | null;
    GroupeUUID: string | null;
};
export type AssociationsMaxAggregateOutputType = {
    PK_UUID: string | null;
    MembreUUID: string | null;
    GroupeUUID: string | null;
};
export type AssociationsCountAggregateOutputType = {
    PK_UUID: number;
    MembreUUID: number;
    GroupeUUID: number;
    _all: number;
};
export type AssociationsMinAggregateInputType = {
    PK_UUID?: true;
    MembreUUID?: true;
    GroupeUUID?: true;
};
export type AssociationsMaxAggregateInputType = {
    PK_UUID?: true;
    MembreUUID?: true;
    GroupeUUID?: true;
};
export type AssociationsCountAggregateInputType = {
    PK_UUID?: true;
    MembreUUID?: true;
    GroupeUUID?: true;
    _all?: true;
};
export type AssociationsAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.AssociationsWhereInput;
    orderBy?: Prisma.AssociationsOrderByWithRelationInput | Prisma.AssociationsOrderByWithRelationInput[];
    cursor?: Prisma.AssociationsWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | AssociationsCountAggregateInputType;
    _min?: AssociationsMinAggregateInputType;
    _max?: AssociationsMaxAggregateInputType;
};
export type GetAssociationsAggregateType<T extends AssociationsAggregateArgs> = {
    [P in keyof T & keyof AggregateAssociations]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateAssociations[P]> : Prisma.GetScalarType<T[P], AggregateAssociations[P]>;
};
export type AssociationsGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.AssociationsWhereInput;
    orderBy?: Prisma.AssociationsOrderByWithAggregationInput | Prisma.AssociationsOrderByWithAggregationInput[];
    by: Prisma.AssociationsScalarFieldEnum[] | Prisma.AssociationsScalarFieldEnum;
    having?: Prisma.AssociationsScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: AssociationsCountAggregateInputType | true;
    _min?: AssociationsMinAggregateInputType;
    _max?: AssociationsMaxAggregateInputType;
};
export type AssociationsGroupByOutputType = {
    PK_UUID: string;
    MembreUUID: string | null;
    GroupeUUID: string | null;
    _count: AssociationsCountAggregateOutputType | null;
    _min: AssociationsMinAggregateOutputType | null;
    _max: AssociationsMaxAggregateOutputType | null;
};
export type GetAssociationsGroupByPayload<T extends AssociationsGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<AssociationsGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof AssociationsGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], AssociationsGroupByOutputType[P]> : Prisma.GetScalarType<T[P], AssociationsGroupByOutputType[P]>;
}>>;
export type AssociationsWhereInput = {
    AND?: Prisma.AssociationsWhereInput | Prisma.AssociationsWhereInput[];
    OR?: Prisma.AssociationsWhereInput[];
    NOT?: Prisma.AssociationsWhereInput | Prisma.AssociationsWhereInput[];
    PK_UUID?: Prisma.StringFilter<"Associations"> | string;
    MembreUUID?: Prisma.StringNullableFilter<"Associations"> | string | null;
    GroupeUUID?: Prisma.StringNullableFilter<"Associations"> | string | null;
    oneMembre?: Prisma.XOR<Prisma.MembresNullableScalarRelationFilter, Prisma.MembresWhereInput> | null;
    oneAssociation?: Prisma.XOR<Prisma.GroupesNullableScalarRelationFilter, Prisma.GroupesWhereInput> | null;
};
export type AssociationsOrderByWithRelationInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    GroupeUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    oneMembre?: Prisma.MembresOrderByWithRelationInput;
    oneAssociation?: Prisma.GroupesOrderByWithRelationInput;
};
export type AssociationsWhereUniqueInput = Prisma.AtLeast<{
    PK_UUID?: string;
    AND?: Prisma.AssociationsWhereInput | Prisma.AssociationsWhereInput[];
    OR?: Prisma.AssociationsWhereInput[];
    NOT?: Prisma.AssociationsWhereInput | Prisma.AssociationsWhereInput[];
    MembreUUID?: Prisma.StringNullableFilter<"Associations"> | string | null;
    GroupeUUID?: Prisma.StringNullableFilter<"Associations"> | string | null;
    oneMembre?: Prisma.XOR<Prisma.MembresNullableScalarRelationFilter, Prisma.MembresWhereInput> | null;
    oneAssociation?: Prisma.XOR<Prisma.GroupesNullableScalarRelationFilter, Prisma.GroupesWhereInput> | null;
}, "PK_UUID">;
export type AssociationsOrderByWithAggregationInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    GroupeUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    _count?: Prisma.AssociationsCountOrderByAggregateInput;
    _max?: Prisma.AssociationsMaxOrderByAggregateInput;
    _min?: Prisma.AssociationsMinOrderByAggregateInput;
};
export type AssociationsScalarWhereWithAggregatesInput = {
    AND?: Prisma.AssociationsScalarWhereWithAggregatesInput | Prisma.AssociationsScalarWhereWithAggregatesInput[];
    OR?: Prisma.AssociationsScalarWhereWithAggregatesInput[];
    NOT?: Prisma.AssociationsScalarWhereWithAggregatesInput | Prisma.AssociationsScalarWhereWithAggregatesInput[];
    PK_UUID?: Prisma.StringWithAggregatesFilter<"Associations"> | string;
    MembreUUID?: Prisma.StringNullableWithAggregatesFilter<"Associations"> | string | null;
    GroupeUUID?: Prisma.StringNullableWithAggregatesFilter<"Associations"> | string | null;
};
export type AssociationsCreateInput = {
    PK_UUID: string;
    oneMembre?: Prisma.MembresCreateNestedOneWithoutAllMembresInput;
    oneAssociation?: Prisma.GroupesCreateNestedOneWithoutAllGroupesInput;
};
export type AssociationsUncheckedCreateInput = {
    PK_UUID: string;
    MembreUUID?: string | null;
    GroupeUUID?: string | null;
};
export type AssociationsUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    oneMembre?: Prisma.MembresUpdateOneWithoutAllMembresNestedInput;
    oneAssociation?: Prisma.GroupesUpdateOneWithoutAllGroupesNestedInput;
};
export type AssociationsUncheckedUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    GroupeUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type AssociationsCreateManyInput = {
    PK_UUID: string;
    MembreUUID?: string | null;
    GroupeUUID?: string | null;
};
export type AssociationsUpdateManyMutationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type AssociationsUncheckedUpdateManyInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    GroupeUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type AssociationsListRelationFilter = {
    every?: Prisma.AssociationsWhereInput;
    some?: Prisma.AssociationsWhereInput;
    none?: Prisma.AssociationsWhereInput;
};
export type AssociationsOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type AssociationsCountOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
    GroupeUUID?: Prisma.SortOrder;
};
export type AssociationsMaxOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
    GroupeUUID?: Prisma.SortOrder;
};
export type AssociationsMinOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
    GroupeUUID?: Prisma.SortOrder;
};
export type AssociationsCreateNestedManyWithoutOneMembreInput = {
    create?: Prisma.XOR<Prisma.AssociationsCreateWithoutOneMembreInput, Prisma.AssociationsUncheckedCreateWithoutOneMembreInput> | Prisma.AssociationsCreateWithoutOneMembreInput[] | Prisma.AssociationsUncheckedCreateWithoutOneMembreInput[];
    connectOrCreate?: Prisma.AssociationsCreateOrConnectWithoutOneMembreInput | Prisma.AssociationsCreateOrConnectWithoutOneMembreInput[];
    createMany?: Prisma.AssociationsCreateManyOneMembreInputEnvelope;
    connect?: Prisma.AssociationsWhereUniqueInput | Prisma.AssociationsWhereUniqueInput[];
};
export type AssociationsUncheckedCreateNestedManyWithoutOneMembreInput = {
    create?: Prisma.XOR<Prisma.AssociationsCreateWithoutOneMembreInput, Prisma.AssociationsUncheckedCreateWithoutOneMembreInput> | Prisma.AssociationsCreateWithoutOneMembreInput[] | Prisma.AssociationsUncheckedCreateWithoutOneMembreInput[];
    connectOrCreate?: Prisma.AssociationsCreateOrConnectWithoutOneMembreInput | Prisma.AssociationsCreateOrConnectWithoutOneMembreInput[];
    createMany?: Prisma.AssociationsCreateManyOneMembreInputEnvelope;
    connect?: Prisma.AssociationsWhereUniqueInput | Prisma.AssociationsWhereUniqueInput[];
};
export type AssociationsUpdateManyWithoutOneMembreNestedInput = {
    create?: Prisma.XOR<Prisma.AssociationsCreateWithoutOneMembreInput, Prisma.AssociationsUncheckedCreateWithoutOneMembreInput> | Prisma.AssociationsCreateWithoutOneMembreInput[] | Prisma.AssociationsUncheckedCreateWithoutOneMembreInput[];
    connectOrCreate?: Prisma.AssociationsCreateOrConnectWithoutOneMembreInput | Prisma.AssociationsCreateOrConnectWithoutOneMembreInput[];
    upsert?: Prisma.AssociationsUpsertWithWhereUniqueWithoutOneMembreInput | Prisma.AssociationsUpsertWithWhereUniqueWithoutOneMembreInput[];
    createMany?: Prisma.AssociationsCreateManyOneMembreInputEnvelope;
    set?: Prisma.AssociationsWhereUniqueInput | Prisma.AssociationsWhereUniqueInput[];
    disconnect?: Prisma.AssociationsWhereUniqueInput | Prisma.AssociationsWhereUniqueInput[];
    delete?: Prisma.AssociationsWhereUniqueInput | Prisma.AssociationsWhereUniqueInput[];
    connect?: Prisma.AssociationsWhereUniqueInput | Prisma.AssociationsWhereUniqueInput[];
    update?: Prisma.AssociationsUpdateWithWhereUniqueWithoutOneMembreInput | Prisma.AssociationsUpdateWithWhereUniqueWithoutOneMembreInput[];
    updateMany?: Prisma.AssociationsUpdateManyWithWhereWithoutOneMembreInput | Prisma.AssociationsUpdateManyWithWhereWithoutOneMembreInput[];
    deleteMany?: Prisma.AssociationsScalarWhereInput | Prisma.AssociationsScalarWhereInput[];
};
export type AssociationsUncheckedUpdateManyWithoutOneMembreNestedInput = {
    create?: Prisma.XOR<Prisma.AssociationsCreateWithoutOneMembreInput, Prisma.AssociationsUncheckedCreateWithoutOneMembreInput> | Prisma.AssociationsCreateWithoutOneMembreInput[] | Prisma.AssociationsUncheckedCreateWithoutOneMembreInput[];
    connectOrCreate?: Prisma.AssociationsCreateOrConnectWithoutOneMembreInput | Prisma.AssociationsCreateOrConnectWithoutOneMembreInput[];
    upsert?: Prisma.AssociationsUpsertWithWhereUniqueWithoutOneMembreInput | Prisma.AssociationsUpsertWithWhereUniqueWithoutOneMembreInput[];
    createMany?: Prisma.AssociationsCreateManyOneMembreInputEnvelope;
    set?: Prisma.AssociationsWhereUniqueInput | Prisma.AssociationsWhereUniqueInput[];
    disconnect?: Prisma.AssociationsWhereUniqueInput | Prisma.AssociationsWhereUniqueInput[];
    delete?: Prisma.AssociationsWhereUniqueInput | Prisma.AssociationsWhereUniqueInput[];
    connect?: Prisma.AssociationsWhereUniqueInput | Prisma.AssociationsWhereUniqueInput[];
    update?: Prisma.AssociationsUpdateWithWhereUniqueWithoutOneMembreInput | Prisma.AssociationsUpdateWithWhereUniqueWithoutOneMembreInput[];
    updateMany?: Prisma.AssociationsUpdateManyWithWhereWithoutOneMembreInput | Prisma.AssociationsUpdateManyWithWhereWithoutOneMembreInput[];
    deleteMany?: Prisma.AssociationsScalarWhereInput | Prisma.AssociationsScalarWhereInput[];
};
export type AssociationsCreateNestedManyWithoutOneAssociationInput = {
    create?: Prisma.XOR<Prisma.AssociationsCreateWithoutOneAssociationInput, Prisma.AssociationsUncheckedCreateWithoutOneAssociationInput> | Prisma.AssociationsCreateWithoutOneAssociationInput[] | Prisma.AssociationsUncheckedCreateWithoutOneAssociationInput[];
    connectOrCreate?: Prisma.AssociationsCreateOrConnectWithoutOneAssociationInput | Prisma.AssociationsCreateOrConnectWithoutOneAssociationInput[];
    createMany?: Prisma.AssociationsCreateManyOneAssociationInputEnvelope;
    connect?: Prisma.AssociationsWhereUniqueInput | Prisma.AssociationsWhereUniqueInput[];
};
export type AssociationsUncheckedCreateNestedManyWithoutOneAssociationInput = {
    create?: Prisma.XOR<Prisma.AssociationsCreateWithoutOneAssociationInput, Prisma.AssociationsUncheckedCreateWithoutOneAssociationInput> | Prisma.AssociationsCreateWithoutOneAssociationInput[] | Prisma.AssociationsUncheckedCreateWithoutOneAssociationInput[];
    connectOrCreate?: Prisma.AssociationsCreateOrConnectWithoutOneAssociationInput | Prisma.AssociationsCreateOrConnectWithoutOneAssociationInput[];
    createMany?: Prisma.AssociationsCreateManyOneAssociationInputEnvelope;
    connect?: Prisma.AssociationsWhereUniqueInput | Prisma.AssociationsWhereUniqueInput[];
};
export type AssociationsUpdateManyWithoutOneAssociationNestedInput = {
    create?: Prisma.XOR<Prisma.AssociationsCreateWithoutOneAssociationInput, Prisma.AssociationsUncheckedCreateWithoutOneAssociationInput> | Prisma.AssociationsCreateWithoutOneAssociationInput[] | Prisma.AssociationsUncheckedCreateWithoutOneAssociationInput[];
    connectOrCreate?: Prisma.AssociationsCreateOrConnectWithoutOneAssociationInput | Prisma.AssociationsCreateOrConnectWithoutOneAssociationInput[];
    upsert?: Prisma.AssociationsUpsertWithWhereUniqueWithoutOneAssociationInput | Prisma.AssociationsUpsertWithWhereUniqueWithoutOneAssociationInput[];
    createMany?: Prisma.AssociationsCreateManyOneAssociationInputEnvelope;
    set?: Prisma.AssociationsWhereUniqueInput | Prisma.AssociationsWhereUniqueInput[];
    disconnect?: Prisma.AssociationsWhereUniqueInput | Prisma.AssociationsWhereUniqueInput[];
    delete?: Prisma.AssociationsWhereUniqueInput | Prisma.AssociationsWhereUniqueInput[];
    connect?: Prisma.AssociationsWhereUniqueInput | Prisma.AssociationsWhereUniqueInput[];
    update?: Prisma.AssociationsUpdateWithWhereUniqueWithoutOneAssociationInput | Prisma.AssociationsUpdateWithWhereUniqueWithoutOneAssociationInput[];
    updateMany?: Prisma.AssociationsUpdateManyWithWhereWithoutOneAssociationInput | Prisma.AssociationsUpdateManyWithWhereWithoutOneAssociationInput[];
    deleteMany?: Prisma.AssociationsScalarWhereInput | Prisma.AssociationsScalarWhereInput[];
};
export type AssociationsUncheckedUpdateManyWithoutOneAssociationNestedInput = {
    create?: Prisma.XOR<Prisma.AssociationsCreateWithoutOneAssociationInput, Prisma.AssociationsUncheckedCreateWithoutOneAssociationInput> | Prisma.AssociationsCreateWithoutOneAssociationInput[] | Prisma.AssociationsUncheckedCreateWithoutOneAssociationInput[];
    connectOrCreate?: Prisma.AssociationsCreateOrConnectWithoutOneAssociationInput | Prisma.AssociationsCreateOrConnectWithoutOneAssociationInput[];
    upsert?: Prisma.AssociationsUpsertWithWhereUniqueWithoutOneAssociationInput | Prisma.AssociationsUpsertWithWhereUniqueWithoutOneAssociationInput[];
    createMany?: Prisma.AssociationsCreateManyOneAssociationInputEnvelope;
    set?: Prisma.AssociationsWhereUniqueInput | Prisma.AssociationsWhereUniqueInput[];
    disconnect?: Prisma.AssociationsWhereUniqueInput | Prisma.AssociationsWhereUniqueInput[];
    delete?: Prisma.AssociationsWhereUniqueInput | Prisma.AssociationsWhereUniqueInput[];
    connect?: Prisma.AssociationsWhereUniqueInput | Prisma.AssociationsWhereUniqueInput[];
    update?: Prisma.AssociationsUpdateWithWhereUniqueWithoutOneAssociationInput | Prisma.AssociationsUpdateWithWhereUniqueWithoutOneAssociationInput[];
    updateMany?: Prisma.AssociationsUpdateManyWithWhereWithoutOneAssociationInput | Prisma.AssociationsUpdateManyWithWhereWithoutOneAssociationInput[];
    deleteMany?: Prisma.AssociationsScalarWhereInput | Prisma.AssociationsScalarWhereInput[];
};
export type AssociationsCreateWithoutOneMembreInput = {
    PK_UUID: string;
    oneAssociation?: Prisma.GroupesCreateNestedOneWithoutAllGroupesInput;
};
export type AssociationsUncheckedCreateWithoutOneMembreInput = {
    PK_UUID: string;
    GroupeUUID?: string | null;
};
export type AssociationsCreateOrConnectWithoutOneMembreInput = {
    where: Prisma.AssociationsWhereUniqueInput;
    create: Prisma.XOR<Prisma.AssociationsCreateWithoutOneMembreInput, Prisma.AssociationsUncheckedCreateWithoutOneMembreInput>;
};
export type AssociationsCreateManyOneMembreInputEnvelope = {
    data: Prisma.AssociationsCreateManyOneMembreInput | Prisma.AssociationsCreateManyOneMembreInput[];
    skipDuplicates?: boolean;
};
export type AssociationsUpsertWithWhereUniqueWithoutOneMembreInput = {
    where: Prisma.AssociationsWhereUniqueInput;
    update: Prisma.XOR<Prisma.AssociationsUpdateWithoutOneMembreInput, Prisma.AssociationsUncheckedUpdateWithoutOneMembreInput>;
    create: Prisma.XOR<Prisma.AssociationsCreateWithoutOneMembreInput, Prisma.AssociationsUncheckedCreateWithoutOneMembreInput>;
};
export type AssociationsUpdateWithWhereUniqueWithoutOneMembreInput = {
    where: Prisma.AssociationsWhereUniqueInput;
    data: Prisma.XOR<Prisma.AssociationsUpdateWithoutOneMembreInput, Prisma.AssociationsUncheckedUpdateWithoutOneMembreInput>;
};
export type AssociationsUpdateManyWithWhereWithoutOneMembreInput = {
    where: Prisma.AssociationsScalarWhereInput;
    data: Prisma.XOR<Prisma.AssociationsUpdateManyMutationInput, Prisma.AssociationsUncheckedUpdateManyWithoutOneMembreInput>;
};
export type AssociationsScalarWhereInput = {
    AND?: Prisma.AssociationsScalarWhereInput | Prisma.AssociationsScalarWhereInput[];
    OR?: Prisma.AssociationsScalarWhereInput[];
    NOT?: Prisma.AssociationsScalarWhereInput | Prisma.AssociationsScalarWhereInput[];
    PK_UUID?: Prisma.StringFilter<"Associations"> | string;
    MembreUUID?: Prisma.StringNullableFilter<"Associations"> | string | null;
    GroupeUUID?: Prisma.StringNullableFilter<"Associations"> | string | null;
};
export type AssociationsCreateWithoutOneAssociationInput = {
    PK_UUID: string;
    oneMembre?: Prisma.MembresCreateNestedOneWithoutAllMembresInput;
};
export type AssociationsUncheckedCreateWithoutOneAssociationInput = {
    PK_UUID: string;
    MembreUUID?: string | null;
};
export type AssociationsCreateOrConnectWithoutOneAssociationInput = {
    where: Prisma.AssociationsWhereUniqueInput;
    create: Prisma.XOR<Prisma.AssociationsCreateWithoutOneAssociationInput, Prisma.AssociationsUncheckedCreateWithoutOneAssociationInput>;
};
export type AssociationsCreateManyOneAssociationInputEnvelope = {
    data: Prisma.AssociationsCreateManyOneAssociationInput | Prisma.AssociationsCreateManyOneAssociationInput[];
    skipDuplicates?: boolean;
};
export type AssociationsUpsertWithWhereUniqueWithoutOneAssociationInput = {
    where: Prisma.AssociationsWhereUniqueInput;
    update: Prisma.XOR<Prisma.AssociationsUpdateWithoutOneAssociationInput, Prisma.AssociationsUncheckedUpdateWithoutOneAssociationInput>;
    create: Prisma.XOR<Prisma.AssociationsCreateWithoutOneAssociationInput, Prisma.AssociationsUncheckedCreateWithoutOneAssociationInput>;
};
export type AssociationsUpdateWithWhereUniqueWithoutOneAssociationInput = {
    where: Prisma.AssociationsWhereUniqueInput;
    data: Prisma.XOR<Prisma.AssociationsUpdateWithoutOneAssociationInput, Prisma.AssociationsUncheckedUpdateWithoutOneAssociationInput>;
};
export type AssociationsUpdateManyWithWhereWithoutOneAssociationInput = {
    where: Prisma.AssociationsScalarWhereInput;
    data: Prisma.XOR<Prisma.AssociationsUpdateManyMutationInput, Prisma.AssociationsUncheckedUpdateManyWithoutOneAssociationInput>;
};
export type AssociationsCreateManyOneMembreInput = {
    PK_UUID: string;
    GroupeUUID?: string | null;
};
export type AssociationsUpdateWithoutOneMembreInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    oneAssociation?: Prisma.GroupesUpdateOneWithoutAllGroupesNestedInput;
};
export type AssociationsUncheckedUpdateWithoutOneMembreInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    GroupeUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type AssociationsUncheckedUpdateManyWithoutOneMembreInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    GroupeUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type AssociationsCreateManyOneAssociationInput = {
    PK_UUID: string;
    MembreUUID?: string | null;
};
export type AssociationsUpdateWithoutOneAssociationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    oneMembre?: Prisma.MembresUpdateOneWithoutAllMembresNestedInput;
};
export type AssociationsUncheckedUpdateWithoutOneAssociationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type AssociationsUncheckedUpdateManyWithoutOneAssociationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type AssociationsSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    GroupeUUID?: boolean;
    oneMembre?: boolean | Prisma.Associations$oneMembreArgs<ExtArgs>;
    oneAssociation?: boolean | Prisma.Associations$oneAssociationArgs<ExtArgs>;
}, ExtArgs["result"]["associations"]>;
export type AssociationsSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    GroupeUUID?: boolean;
    oneMembre?: boolean | Prisma.Associations$oneMembreArgs<ExtArgs>;
    oneAssociation?: boolean | Prisma.Associations$oneAssociationArgs<ExtArgs>;
}, ExtArgs["result"]["associations"]>;
export type AssociationsSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    GroupeUUID?: boolean;
    oneMembre?: boolean | Prisma.Associations$oneMembreArgs<ExtArgs>;
    oneAssociation?: boolean | Prisma.Associations$oneAssociationArgs<ExtArgs>;
}, ExtArgs["result"]["associations"]>;
export type AssociationsSelectScalar = {
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    GroupeUUID?: boolean;
};
export type AssociationsOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"PK_UUID" | "MembreUUID" | "GroupeUUID", ExtArgs["result"]["associations"]>;
export type AssociationsInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneMembre?: boolean | Prisma.Associations$oneMembreArgs<ExtArgs>;
    oneAssociation?: boolean | Prisma.Associations$oneAssociationArgs<ExtArgs>;
};
export type AssociationsIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneMembre?: boolean | Prisma.Associations$oneMembreArgs<ExtArgs>;
    oneAssociation?: boolean | Prisma.Associations$oneAssociationArgs<ExtArgs>;
};
export type AssociationsIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneMembre?: boolean | Prisma.Associations$oneMembreArgs<ExtArgs>;
    oneAssociation?: boolean | Prisma.Associations$oneAssociationArgs<ExtArgs>;
};
export type $AssociationsPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Associations";
    objects: {
        oneMembre: Prisma.$MembresPayload<ExtArgs> | null;
        oneAssociation: Prisma.$GroupesPayload<ExtArgs> | null;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        PK_UUID: string;
        MembreUUID: string | null;
        GroupeUUID: string | null;
    }, ExtArgs["result"]["associations"]>;
    composites: {};
};
export type AssociationsGetPayload<S extends boolean | null | undefined | AssociationsDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$AssociationsPayload, S>;
export type AssociationsCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<AssociationsFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: AssociationsCountAggregateInputType | true;
};
export interface AssociationsDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Associations'];
        meta: {
            name: 'Associations';
        };
    };
    findUnique<T extends AssociationsFindUniqueArgs>(args: Prisma.SelectSubset<T, AssociationsFindUniqueArgs<ExtArgs>>): Prisma.Prisma__AssociationsClient<runtime.Types.Result.GetResult<Prisma.$AssociationsPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends AssociationsFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, AssociationsFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__AssociationsClient<runtime.Types.Result.GetResult<Prisma.$AssociationsPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends AssociationsFindFirstArgs>(args?: Prisma.SelectSubset<T, AssociationsFindFirstArgs<ExtArgs>>): Prisma.Prisma__AssociationsClient<runtime.Types.Result.GetResult<Prisma.$AssociationsPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends AssociationsFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, AssociationsFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__AssociationsClient<runtime.Types.Result.GetResult<Prisma.$AssociationsPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends AssociationsFindManyArgs>(args?: Prisma.SelectSubset<T, AssociationsFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$AssociationsPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends AssociationsCreateArgs>(args: Prisma.SelectSubset<T, AssociationsCreateArgs<ExtArgs>>): Prisma.Prisma__AssociationsClient<runtime.Types.Result.GetResult<Prisma.$AssociationsPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends AssociationsCreateManyArgs>(args?: Prisma.SelectSubset<T, AssociationsCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends AssociationsCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, AssociationsCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$AssociationsPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends AssociationsDeleteArgs>(args: Prisma.SelectSubset<T, AssociationsDeleteArgs<ExtArgs>>): Prisma.Prisma__AssociationsClient<runtime.Types.Result.GetResult<Prisma.$AssociationsPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends AssociationsUpdateArgs>(args: Prisma.SelectSubset<T, AssociationsUpdateArgs<ExtArgs>>): Prisma.Prisma__AssociationsClient<runtime.Types.Result.GetResult<Prisma.$AssociationsPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends AssociationsDeleteManyArgs>(args?: Prisma.SelectSubset<T, AssociationsDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends AssociationsUpdateManyArgs>(args: Prisma.SelectSubset<T, AssociationsUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends AssociationsUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, AssociationsUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$AssociationsPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends AssociationsUpsertArgs>(args: Prisma.SelectSubset<T, AssociationsUpsertArgs<ExtArgs>>): Prisma.Prisma__AssociationsClient<runtime.Types.Result.GetResult<Prisma.$AssociationsPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends AssociationsCountArgs>(args?: Prisma.Subset<T, AssociationsCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], AssociationsCountAggregateOutputType> : number>;
    aggregate<T extends AssociationsAggregateArgs>(args: Prisma.Subset<T, AssociationsAggregateArgs>): Prisma.PrismaPromise<GetAssociationsAggregateType<T>>;
    groupBy<T extends AssociationsGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: AssociationsGroupByArgs['orderBy'];
    } : {
        orderBy?: AssociationsGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, AssociationsGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetAssociationsGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: AssociationsFieldRefs;
}
export interface Prisma__AssociationsClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    oneMembre<T extends Prisma.Associations$oneMembreArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Associations$oneMembreArgs<ExtArgs>>): Prisma.Prisma__MembresClient<runtime.Types.Result.GetResult<Prisma.$MembresPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    oneAssociation<T extends Prisma.Associations$oneAssociationArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Associations$oneAssociationArgs<ExtArgs>>): Prisma.Prisma__GroupesClient<runtime.Types.Result.GetResult<Prisma.$GroupesPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface AssociationsFieldRefs {
    readonly PK_UUID: Prisma.FieldRef<"Associations", 'String'>;
    readonly MembreUUID: Prisma.FieldRef<"Associations", 'String'>;
    readonly GroupeUUID: Prisma.FieldRef<"Associations", 'String'>;
}
export type AssociationsFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AssociationsSelect<ExtArgs> | null;
    omit?: Prisma.AssociationsOmit<ExtArgs> | null;
    include?: Prisma.AssociationsInclude<ExtArgs> | null;
    where: Prisma.AssociationsWhereUniqueInput;
};
export type AssociationsFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AssociationsSelect<ExtArgs> | null;
    omit?: Prisma.AssociationsOmit<ExtArgs> | null;
    include?: Prisma.AssociationsInclude<ExtArgs> | null;
    where: Prisma.AssociationsWhereUniqueInput;
};
export type AssociationsFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AssociationsSelect<ExtArgs> | null;
    omit?: Prisma.AssociationsOmit<ExtArgs> | null;
    include?: Prisma.AssociationsInclude<ExtArgs> | null;
    where?: Prisma.AssociationsWhereInput;
    orderBy?: Prisma.AssociationsOrderByWithRelationInput | Prisma.AssociationsOrderByWithRelationInput[];
    cursor?: Prisma.AssociationsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.AssociationsScalarFieldEnum | Prisma.AssociationsScalarFieldEnum[];
};
export type AssociationsFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AssociationsSelect<ExtArgs> | null;
    omit?: Prisma.AssociationsOmit<ExtArgs> | null;
    include?: Prisma.AssociationsInclude<ExtArgs> | null;
    where?: Prisma.AssociationsWhereInput;
    orderBy?: Prisma.AssociationsOrderByWithRelationInput | Prisma.AssociationsOrderByWithRelationInput[];
    cursor?: Prisma.AssociationsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.AssociationsScalarFieldEnum | Prisma.AssociationsScalarFieldEnum[];
};
export type AssociationsFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AssociationsSelect<ExtArgs> | null;
    omit?: Prisma.AssociationsOmit<ExtArgs> | null;
    include?: Prisma.AssociationsInclude<ExtArgs> | null;
    where?: Prisma.AssociationsWhereInput;
    orderBy?: Prisma.AssociationsOrderByWithRelationInput | Prisma.AssociationsOrderByWithRelationInput[];
    cursor?: Prisma.AssociationsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.AssociationsScalarFieldEnum | Prisma.AssociationsScalarFieldEnum[];
};
export type AssociationsCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AssociationsSelect<ExtArgs> | null;
    omit?: Prisma.AssociationsOmit<ExtArgs> | null;
    include?: Prisma.AssociationsInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.AssociationsCreateInput, Prisma.AssociationsUncheckedCreateInput>;
};
export type AssociationsCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.AssociationsCreateManyInput | Prisma.AssociationsCreateManyInput[];
    skipDuplicates?: boolean;
};
export type AssociationsCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AssociationsSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.AssociationsOmit<ExtArgs> | null;
    data: Prisma.AssociationsCreateManyInput | Prisma.AssociationsCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.AssociationsIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type AssociationsUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AssociationsSelect<ExtArgs> | null;
    omit?: Prisma.AssociationsOmit<ExtArgs> | null;
    include?: Prisma.AssociationsInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.AssociationsUpdateInput, Prisma.AssociationsUncheckedUpdateInput>;
    where: Prisma.AssociationsWhereUniqueInput;
};
export type AssociationsUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.AssociationsUpdateManyMutationInput, Prisma.AssociationsUncheckedUpdateManyInput>;
    where?: Prisma.AssociationsWhereInput;
    limit?: number;
};
export type AssociationsUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AssociationsSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.AssociationsOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.AssociationsUpdateManyMutationInput, Prisma.AssociationsUncheckedUpdateManyInput>;
    where?: Prisma.AssociationsWhereInput;
    limit?: number;
    include?: Prisma.AssociationsIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type AssociationsUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AssociationsSelect<ExtArgs> | null;
    omit?: Prisma.AssociationsOmit<ExtArgs> | null;
    include?: Prisma.AssociationsInclude<ExtArgs> | null;
    where: Prisma.AssociationsWhereUniqueInput;
    create: Prisma.XOR<Prisma.AssociationsCreateInput, Prisma.AssociationsUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.AssociationsUpdateInput, Prisma.AssociationsUncheckedUpdateInput>;
};
export type AssociationsDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AssociationsSelect<ExtArgs> | null;
    omit?: Prisma.AssociationsOmit<ExtArgs> | null;
    include?: Prisma.AssociationsInclude<ExtArgs> | null;
    where: Prisma.AssociationsWhereUniqueInput;
};
export type AssociationsDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.AssociationsWhereInput;
    limit?: number;
};
export type Associations$oneMembreArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MembresSelect<ExtArgs> | null;
    omit?: Prisma.MembresOmit<ExtArgs> | null;
    include?: Prisma.MembresInclude<ExtArgs> | null;
    where?: Prisma.MembresWhereInput;
};
export type Associations$oneAssociationArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.GroupesSelect<ExtArgs> | null;
    omit?: Prisma.GroupesOmit<ExtArgs> | null;
    include?: Prisma.GroupesInclude<ExtArgs> | null;
    where?: Prisma.GroupesWhereInput;
};
export type AssociationsDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AssociationsSelect<ExtArgs> | null;
    omit?: Prisma.AssociationsOmit<ExtArgs> | null;
    include?: Prisma.AssociationsInclude<ExtArgs> | null;
};
