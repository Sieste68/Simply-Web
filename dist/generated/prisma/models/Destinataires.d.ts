import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type DestinatairesModel = runtime.Types.Result.DefaultSelection<Prisma.$DestinatairesPayload>;
export type AggregateDestinataires = {
    _count: DestinatairesCountAggregateOutputType | null;
    _min: DestinatairesMinAggregateOutputType | null;
    _max: DestinatairesMaxAggregateOutputType | null;
};
export type DestinatairesMinAggregateOutputType = {
    PK_UUID: string | null;
    MembreUUID: string | null;
    MessageUUID: string | null;
    onError: boolean | null;
};
export type DestinatairesMaxAggregateOutputType = {
    PK_UUID: string | null;
    MembreUUID: string | null;
    MessageUUID: string | null;
    onError: boolean | null;
};
export type DestinatairesCountAggregateOutputType = {
    PK_UUID: number;
    MembreUUID: number;
    MessageUUID: number;
    onError: number;
    _all: number;
};
export type DestinatairesMinAggregateInputType = {
    PK_UUID?: true;
    MembreUUID?: true;
    MessageUUID?: true;
    onError?: true;
};
export type DestinatairesMaxAggregateInputType = {
    PK_UUID?: true;
    MembreUUID?: true;
    MessageUUID?: true;
    onError?: true;
};
export type DestinatairesCountAggregateInputType = {
    PK_UUID?: true;
    MembreUUID?: true;
    MessageUUID?: true;
    onError?: true;
    _all?: true;
};
export type DestinatairesAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.DestinatairesWhereInput;
    orderBy?: Prisma.DestinatairesOrderByWithRelationInput | Prisma.DestinatairesOrderByWithRelationInput[];
    cursor?: Prisma.DestinatairesWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | DestinatairesCountAggregateInputType;
    _min?: DestinatairesMinAggregateInputType;
    _max?: DestinatairesMaxAggregateInputType;
};
export type GetDestinatairesAggregateType<T extends DestinatairesAggregateArgs> = {
    [P in keyof T & keyof AggregateDestinataires]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateDestinataires[P]> : Prisma.GetScalarType<T[P], AggregateDestinataires[P]>;
};
export type DestinatairesGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.DestinatairesWhereInput;
    orderBy?: Prisma.DestinatairesOrderByWithAggregationInput | Prisma.DestinatairesOrderByWithAggregationInput[];
    by: Prisma.DestinatairesScalarFieldEnum[] | Prisma.DestinatairesScalarFieldEnum;
    having?: Prisma.DestinatairesScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: DestinatairesCountAggregateInputType | true;
    _min?: DestinatairesMinAggregateInputType;
    _max?: DestinatairesMaxAggregateInputType;
};
export type DestinatairesGroupByOutputType = {
    PK_UUID: string;
    MembreUUID: string | null;
    MessageUUID: string | null;
    onError: boolean;
    _count: DestinatairesCountAggregateOutputType | null;
    _min: DestinatairesMinAggregateOutputType | null;
    _max: DestinatairesMaxAggregateOutputType | null;
};
export type GetDestinatairesGroupByPayload<T extends DestinatairesGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<DestinatairesGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof DestinatairesGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], DestinatairesGroupByOutputType[P]> : Prisma.GetScalarType<T[P], DestinatairesGroupByOutputType[P]>;
}>>;
export type DestinatairesWhereInput = {
    AND?: Prisma.DestinatairesWhereInput | Prisma.DestinatairesWhereInput[];
    OR?: Prisma.DestinatairesWhereInput[];
    NOT?: Prisma.DestinatairesWhereInput | Prisma.DestinatairesWhereInput[];
    PK_UUID?: Prisma.StringFilter<"Destinataires"> | string;
    MembreUUID?: Prisma.StringNullableFilter<"Destinataires"> | string | null;
    MessageUUID?: Prisma.StringNullableFilter<"Destinataires"> | string | null;
    onError?: Prisma.BoolFilter<"Destinataires"> | boolean;
    oneMembre?: Prisma.XOR<Prisma.MembresNullableScalarRelationFilter, Prisma.MembresWhereInput> | null;
    oneMessage?: Prisma.XOR<Prisma.MessagesNullableScalarRelationFilter, Prisma.MessagesWhereInput> | null;
};
export type DestinatairesOrderByWithRelationInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    MessageUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    onError?: Prisma.SortOrder;
    oneMembre?: Prisma.MembresOrderByWithRelationInput;
    oneMessage?: Prisma.MessagesOrderByWithRelationInput;
};
export type DestinatairesWhereUniqueInput = Prisma.AtLeast<{
    PK_UUID?: string;
    AND?: Prisma.DestinatairesWhereInput | Prisma.DestinatairesWhereInput[];
    OR?: Prisma.DestinatairesWhereInput[];
    NOT?: Prisma.DestinatairesWhereInput | Prisma.DestinatairesWhereInput[];
    MembreUUID?: Prisma.StringNullableFilter<"Destinataires"> | string | null;
    MessageUUID?: Prisma.StringNullableFilter<"Destinataires"> | string | null;
    onError?: Prisma.BoolFilter<"Destinataires"> | boolean;
    oneMembre?: Prisma.XOR<Prisma.MembresNullableScalarRelationFilter, Prisma.MembresWhereInput> | null;
    oneMessage?: Prisma.XOR<Prisma.MessagesNullableScalarRelationFilter, Prisma.MessagesWhereInput> | null;
}, "PK_UUID">;
export type DestinatairesOrderByWithAggregationInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    MessageUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    onError?: Prisma.SortOrder;
    _count?: Prisma.DestinatairesCountOrderByAggregateInput;
    _max?: Prisma.DestinatairesMaxOrderByAggregateInput;
    _min?: Prisma.DestinatairesMinOrderByAggregateInput;
};
export type DestinatairesScalarWhereWithAggregatesInput = {
    AND?: Prisma.DestinatairesScalarWhereWithAggregatesInput | Prisma.DestinatairesScalarWhereWithAggregatesInput[];
    OR?: Prisma.DestinatairesScalarWhereWithAggregatesInput[];
    NOT?: Prisma.DestinatairesScalarWhereWithAggregatesInput | Prisma.DestinatairesScalarWhereWithAggregatesInput[];
    PK_UUID?: Prisma.StringWithAggregatesFilter<"Destinataires"> | string;
    MembreUUID?: Prisma.StringNullableWithAggregatesFilter<"Destinataires"> | string | null;
    MessageUUID?: Prisma.StringNullableWithAggregatesFilter<"Destinataires"> | string | null;
    onError?: Prisma.BoolWithAggregatesFilter<"Destinataires"> | boolean;
};
export type DestinatairesCreateInput = {
    PK_UUID: string;
    onError?: boolean;
    oneMembre?: Prisma.MembresCreateNestedOneWithoutAllDestinatairesInput;
    oneMessage?: Prisma.MessagesCreateNestedOneWithoutAllDestinatairesInput;
};
export type DestinatairesUncheckedCreateInput = {
    PK_UUID: string;
    MembreUUID?: string | null;
    MessageUUID?: string | null;
    onError?: boolean;
};
export type DestinatairesUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    onError?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    oneMembre?: Prisma.MembresUpdateOneWithoutAllDestinatairesNestedInput;
    oneMessage?: Prisma.MessagesUpdateOneWithoutAllDestinatairesNestedInput;
};
export type DestinatairesUncheckedUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    MessageUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    onError?: Prisma.BoolFieldUpdateOperationsInput | boolean;
};
export type DestinatairesCreateManyInput = {
    PK_UUID: string;
    MembreUUID?: string | null;
    MessageUUID?: string | null;
    onError?: boolean;
};
export type DestinatairesUpdateManyMutationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    onError?: Prisma.BoolFieldUpdateOperationsInput | boolean;
};
export type DestinatairesUncheckedUpdateManyInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    MessageUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    onError?: Prisma.BoolFieldUpdateOperationsInput | boolean;
};
export type DestinatairesListRelationFilter = {
    every?: Prisma.DestinatairesWhereInput;
    some?: Prisma.DestinatairesWhereInput;
    none?: Prisma.DestinatairesWhereInput;
};
export type DestinatairesOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type DestinatairesCountOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
    MessageUUID?: Prisma.SortOrder;
    onError?: Prisma.SortOrder;
};
export type DestinatairesMaxOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
    MessageUUID?: Prisma.SortOrder;
    onError?: Prisma.SortOrder;
};
export type DestinatairesMinOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
    MessageUUID?: Prisma.SortOrder;
    onError?: Prisma.SortOrder;
};
export type DestinatairesCreateNestedManyWithoutOneMembreInput = {
    create?: Prisma.XOR<Prisma.DestinatairesCreateWithoutOneMembreInput, Prisma.DestinatairesUncheckedCreateWithoutOneMembreInput> | Prisma.DestinatairesCreateWithoutOneMembreInput[] | Prisma.DestinatairesUncheckedCreateWithoutOneMembreInput[];
    connectOrCreate?: Prisma.DestinatairesCreateOrConnectWithoutOneMembreInput | Prisma.DestinatairesCreateOrConnectWithoutOneMembreInput[];
    createMany?: Prisma.DestinatairesCreateManyOneMembreInputEnvelope;
    connect?: Prisma.DestinatairesWhereUniqueInput | Prisma.DestinatairesWhereUniqueInput[];
};
export type DestinatairesUncheckedCreateNestedManyWithoutOneMembreInput = {
    create?: Prisma.XOR<Prisma.DestinatairesCreateWithoutOneMembreInput, Prisma.DestinatairesUncheckedCreateWithoutOneMembreInput> | Prisma.DestinatairesCreateWithoutOneMembreInput[] | Prisma.DestinatairesUncheckedCreateWithoutOneMembreInput[];
    connectOrCreate?: Prisma.DestinatairesCreateOrConnectWithoutOneMembreInput | Prisma.DestinatairesCreateOrConnectWithoutOneMembreInput[];
    createMany?: Prisma.DestinatairesCreateManyOneMembreInputEnvelope;
    connect?: Prisma.DestinatairesWhereUniqueInput | Prisma.DestinatairesWhereUniqueInput[];
};
export type DestinatairesUpdateManyWithoutOneMembreNestedInput = {
    create?: Prisma.XOR<Prisma.DestinatairesCreateWithoutOneMembreInput, Prisma.DestinatairesUncheckedCreateWithoutOneMembreInput> | Prisma.DestinatairesCreateWithoutOneMembreInput[] | Prisma.DestinatairesUncheckedCreateWithoutOneMembreInput[];
    connectOrCreate?: Prisma.DestinatairesCreateOrConnectWithoutOneMembreInput | Prisma.DestinatairesCreateOrConnectWithoutOneMembreInput[];
    upsert?: Prisma.DestinatairesUpsertWithWhereUniqueWithoutOneMembreInput | Prisma.DestinatairesUpsertWithWhereUniqueWithoutOneMembreInput[];
    createMany?: Prisma.DestinatairesCreateManyOneMembreInputEnvelope;
    set?: Prisma.DestinatairesWhereUniqueInput | Prisma.DestinatairesWhereUniqueInput[];
    disconnect?: Prisma.DestinatairesWhereUniqueInput | Prisma.DestinatairesWhereUniqueInput[];
    delete?: Prisma.DestinatairesWhereUniqueInput | Prisma.DestinatairesWhereUniqueInput[];
    connect?: Prisma.DestinatairesWhereUniqueInput | Prisma.DestinatairesWhereUniqueInput[];
    update?: Prisma.DestinatairesUpdateWithWhereUniqueWithoutOneMembreInput | Prisma.DestinatairesUpdateWithWhereUniqueWithoutOneMembreInput[];
    updateMany?: Prisma.DestinatairesUpdateManyWithWhereWithoutOneMembreInput | Prisma.DestinatairesUpdateManyWithWhereWithoutOneMembreInput[];
    deleteMany?: Prisma.DestinatairesScalarWhereInput | Prisma.DestinatairesScalarWhereInput[];
};
export type DestinatairesUncheckedUpdateManyWithoutOneMembreNestedInput = {
    create?: Prisma.XOR<Prisma.DestinatairesCreateWithoutOneMembreInput, Prisma.DestinatairesUncheckedCreateWithoutOneMembreInput> | Prisma.DestinatairesCreateWithoutOneMembreInput[] | Prisma.DestinatairesUncheckedCreateWithoutOneMembreInput[];
    connectOrCreate?: Prisma.DestinatairesCreateOrConnectWithoutOneMembreInput | Prisma.DestinatairesCreateOrConnectWithoutOneMembreInput[];
    upsert?: Prisma.DestinatairesUpsertWithWhereUniqueWithoutOneMembreInput | Prisma.DestinatairesUpsertWithWhereUniqueWithoutOneMembreInput[];
    createMany?: Prisma.DestinatairesCreateManyOneMembreInputEnvelope;
    set?: Prisma.DestinatairesWhereUniqueInput | Prisma.DestinatairesWhereUniqueInput[];
    disconnect?: Prisma.DestinatairesWhereUniqueInput | Prisma.DestinatairesWhereUniqueInput[];
    delete?: Prisma.DestinatairesWhereUniqueInput | Prisma.DestinatairesWhereUniqueInput[];
    connect?: Prisma.DestinatairesWhereUniqueInput | Prisma.DestinatairesWhereUniqueInput[];
    update?: Prisma.DestinatairesUpdateWithWhereUniqueWithoutOneMembreInput | Prisma.DestinatairesUpdateWithWhereUniqueWithoutOneMembreInput[];
    updateMany?: Prisma.DestinatairesUpdateManyWithWhereWithoutOneMembreInput | Prisma.DestinatairesUpdateManyWithWhereWithoutOneMembreInput[];
    deleteMany?: Prisma.DestinatairesScalarWhereInput | Prisma.DestinatairesScalarWhereInput[];
};
export type DestinatairesCreateNestedManyWithoutOneMessageInput = {
    create?: Prisma.XOR<Prisma.DestinatairesCreateWithoutOneMessageInput, Prisma.DestinatairesUncheckedCreateWithoutOneMessageInput> | Prisma.DestinatairesCreateWithoutOneMessageInput[] | Prisma.DestinatairesUncheckedCreateWithoutOneMessageInput[];
    connectOrCreate?: Prisma.DestinatairesCreateOrConnectWithoutOneMessageInput | Prisma.DestinatairesCreateOrConnectWithoutOneMessageInput[];
    createMany?: Prisma.DestinatairesCreateManyOneMessageInputEnvelope;
    connect?: Prisma.DestinatairesWhereUniqueInput | Prisma.DestinatairesWhereUniqueInput[];
};
export type DestinatairesUncheckedCreateNestedManyWithoutOneMessageInput = {
    create?: Prisma.XOR<Prisma.DestinatairesCreateWithoutOneMessageInput, Prisma.DestinatairesUncheckedCreateWithoutOneMessageInput> | Prisma.DestinatairesCreateWithoutOneMessageInput[] | Prisma.DestinatairesUncheckedCreateWithoutOneMessageInput[];
    connectOrCreate?: Prisma.DestinatairesCreateOrConnectWithoutOneMessageInput | Prisma.DestinatairesCreateOrConnectWithoutOneMessageInput[];
    createMany?: Prisma.DestinatairesCreateManyOneMessageInputEnvelope;
    connect?: Prisma.DestinatairesWhereUniqueInput | Prisma.DestinatairesWhereUniqueInput[];
};
export type DestinatairesUpdateManyWithoutOneMessageNestedInput = {
    create?: Prisma.XOR<Prisma.DestinatairesCreateWithoutOneMessageInput, Prisma.DestinatairesUncheckedCreateWithoutOneMessageInput> | Prisma.DestinatairesCreateWithoutOneMessageInput[] | Prisma.DestinatairesUncheckedCreateWithoutOneMessageInput[];
    connectOrCreate?: Prisma.DestinatairesCreateOrConnectWithoutOneMessageInput | Prisma.DestinatairesCreateOrConnectWithoutOneMessageInput[];
    upsert?: Prisma.DestinatairesUpsertWithWhereUniqueWithoutOneMessageInput | Prisma.DestinatairesUpsertWithWhereUniqueWithoutOneMessageInput[];
    createMany?: Prisma.DestinatairesCreateManyOneMessageInputEnvelope;
    set?: Prisma.DestinatairesWhereUniqueInput | Prisma.DestinatairesWhereUniqueInput[];
    disconnect?: Prisma.DestinatairesWhereUniqueInput | Prisma.DestinatairesWhereUniqueInput[];
    delete?: Prisma.DestinatairesWhereUniqueInput | Prisma.DestinatairesWhereUniqueInput[];
    connect?: Prisma.DestinatairesWhereUniqueInput | Prisma.DestinatairesWhereUniqueInput[];
    update?: Prisma.DestinatairesUpdateWithWhereUniqueWithoutOneMessageInput | Prisma.DestinatairesUpdateWithWhereUniqueWithoutOneMessageInput[];
    updateMany?: Prisma.DestinatairesUpdateManyWithWhereWithoutOneMessageInput | Prisma.DestinatairesUpdateManyWithWhereWithoutOneMessageInput[];
    deleteMany?: Prisma.DestinatairesScalarWhereInput | Prisma.DestinatairesScalarWhereInput[];
};
export type DestinatairesUncheckedUpdateManyWithoutOneMessageNestedInput = {
    create?: Prisma.XOR<Prisma.DestinatairesCreateWithoutOneMessageInput, Prisma.DestinatairesUncheckedCreateWithoutOneMessageInput> | Prisma.DestinatairesCreateWithoutOneMessageInput[] | Prisma.DestinatairesUncheckedCreateWithoutOneMessageInput[];
    connectOrCreate?: Prisma.DestinatairesCreateOrConnectWithoutOneMessageInput | Prisma.DestinatairesCreateOrConnectWithoutOneMessageInput[];
    upsert?: Prisma.DestinatairesUpsertWithWhereUniqueWithoutOneMessageInput | Prisma.DestinatairesUpsertWithWhereUniqueWithoutOneMessageInput[];
    createMany?: Prisma.DestinatairesCreateManyOneMessageInputEnvelope;
    set?: Prisma.DestinatairesWhereUniqueInput | Prisma.DestinatairesWhereUniqueInput[];
    disconnect?: Prisma.DestinatairesWhereUniqueInput | Prisma.DestinatairesWhereUniqueInput[];
    delete?: Prisma.DestinatairesWhereUniqueInput | Prisma.DestinatairesWhereUniqueInput[];
    connect?: Prisma.DestinatairesWhereUniqueInput | Prisma.DestinatairesWhereUniqueInput[];
    update?: Prisma.DestinatairesUpdateWithWhereUniqueWithoutOneMessageInput | Prisma.DestinatairesUpdateWithWhereUniqueWithoutOneMessageInput[];
    updateMany?: Prisma.DestinatairesUpdateManyWithWhereWithoutOneMessageInput | Prisma.DestinatairesUpdateManyWithWhereWithoutOneMessageInput[];
    deleteMany?: Prisma.DestinatairesScalarWhereInput | Prisma.DestinatairesScalarWhereInput[];
};
export type DestinatairesCreateWithoutOneMembreInput = {
    PK_UUID: string;
    onError?: boolean;
    oneMessage?: Prisma.MessagesCreateNestedOneWithoutAllDestinatairesInput;
};
export type DestinatairesUncheckedCreateWithoutOneMembreInput = {
    PK_UUID: string;
    MessageUUID?: string | null;
    onError?: boolean;
};
export type DestinatairesCreateOrConnectWithoutOneMembreInput = {
    where: Prisma.DestinatairesWhereUniqueInput;
    create: Prisma.XOR<Prisma.DestinatairesCreateWithoutOneMembreInput, Prisma.DestinatairesUncheckedCreateWithoutOneMembreInput>;
};
export type DestinatairesCreateManyOneMembreInputEnvelope = {
    data: Prisma.DestinatairesCreateManyOneMembreInput | Prisma.DestinatairesCreateManyOneMembreInput[];
    skipDuplicates?: boolean;
};
export type DestinatairesUpsertWithWhereUniqueWithoutOneMembreInput = {
    where: Prisma.DestinatairesWhereUniqueInput;
    update: Prisma.XOR<Prisma.DestinatairesUpdateWithoutOneMembreInput, Prisma.DestinatairesUncheckedUpdateWithoutOneMembreInput>;
    create: Prisma.XOR<Prisma.DestinatairesCreateWithoutOneMembreInput, Prisma.DestinatairesUncheckedCreateWithoutOneMembreInput>;
};
export type DestinatairesUpdateWithWhereUniqueWithoutOneMembreInput = {
    where: Prisma.DestinatairesWhereUniqueInput;
    data: Prisma.XOR<Prisma.DestinatairesUpdateWithoutOneMembreInput, Prisma.DestinatairesUncheckedUpdateWithoutOneMembreInput>;
};
export type DestinatairesUpdateManyWithWhereWithoutOneMembreInput = {
    where: Prisma.DestinatairesScalarWhereInput;
    data: Prisma.XOR<Prisma.DestinatairesUpdateManyMutationInput, Prisma.DestinatairesUncheckedUpdateManyWithoutOneMembreInput>;
};
export type DestinatairesScalarWhereInput = {
    AND?: Prisma.DestinatairesScalarWhereInput | Prisma.DestinatairesScalarWhereInput[];
    OR?: Prisma.DestinatairesScalarWhereInput[];
    NOT?: Prisma.DestinatairesScalarWhereInput | Prisma.DestinatairesScalarWhereInput[];
    PK_UUID?: Prisma.StringFilter<"Destinataires"> | string;
    MembreUUID?: Prisma.StringNullableFilter<"Destinataires"> | string | null;
    MessageUUID?: Prisma.StringNullableFilter<"Destinataires"> | string | null;
    onError?: Prisma.BoolFilter<"Destinataires"> | boolean;
};
export type DestinatairesCreateWithoutOneMessageInput = {
    PK_UUID: string;
    onError?: boolean;
    oneMembre?: Prisma.MembresCreateNestedOneWithoutAllDestinatairesInput;
};
export type DestinatairesUncheckedCreateWithoutOneMessageInput = {
    PK_UUID: string;
    MembreUUID?: string | null;
    onError?: boolean;
};
export type DestinatairesCreateOrConnectWithoutOneMessageInput = {
    where: Prisma.DestinatairesWhereUniqueInput;
    create: Prisma.XOR<Prisma.DestinatairesCreateWithoutOneMessageInput, Prisma.DestinatairesUncheckedCreateWithoutOneMessageInput>;
};
export type DestinatairesCreateManyOneMessageInputEnvelope = {
    data: Prisma.DestinatairesCreateManyOneMessageInput | Prisma.DestinatairesCreateManyOneMessageInput[];
    skipDuplicates?: boolean;
};
export type DestinatairesUpsertWithWhereUniqueWithoutOneMessageInput = {
    where: Prisma.DestinatairesWhereUniqueInput;
    update: Prisma.XOR<Prisma.DestinatairesUpdateWithoutOneMessageInput, Prisma.DestinatairesUncheckedUpdateWithoutOneMessageInput>;
    create: Prisma.XOR<Prisma.DestinatairesCreateWithoutOneMessageInput, Prisma.DestinatairesUncheckedCreateWithoutOneMessageInput>;
};
export type DestinatairesUpdateWithWhereUniqueWithoutOneMessageInput = {
    where: Prisma.DestinatairesWhereUniqueInput;
    data: Prisma.XOR<Prisma.DestinatairesUpdateWithoutOneMessageInput, Prisma.DestinatairesUncheckedUpdateWithoutOneMessageInput>;
};
export type DestinatairesUpdateManyWithWhereWithoutOneMessageInput = {
    where: Prisma.DestinatairesScalarWhereInput;
    data: Prisma.XOR<Prisma.DestinatairesUpdateManyMutationInput, Prisma.DestinatairesUncheckedUpdateManyWithoutOneMessageInput>;
};
export type DestinatairesCreateManyOneMembreInput = {
    PK_UUID: string;
    MessageUUID?: string | null;
    onError?: boolean;
};
export type DestinatairesUpdateWithoutOneMembreInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    onError?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    oneMessage?: Prisma.MessagesUpdateOneWithoutAllDestinatairesNestedInput;
};
export type DestinatairesUncheckedUpdateWithoutOneMembreInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MessageUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    onError?: Prisma.BoolFieldUpdateOperationsInput | boolean;
};
export type DestinatairesUncheckedUpdateManyWithoutOneMembreInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MessageUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    onError?: Prisma.BoolFieldUpdateOperationsInput | boolean;
};
export type DestinatairesCreateManyOneMessageInput = {
    PK_UUID: string;
    MembreUUID?: string | null;
    onError?: boolean;
};
export type DestinatairesUpdateWithoutOneMessageInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    onError?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    oneMembre?: Prisma.MembresUpdateOneWithoutAllDestinatairesNestedInput;
};
export type DestinatairesUncheckedUpdateWithoutOneMessageInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    onError?: Prisma.BoolFieldUpdateOperationsInput | boolean;
};
export type DestinatairesUncheckedUpdateManyWithoutOneMessageInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    onError?: Prisma.BoolFieldUpdateOperationsInput | boolean;
};
export type DestinatairesSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    MessageUUID?: boolean;
    onError?: boolean;
    oneMembre?: boolean | Prisma.Destinataires$oneMembreArgs<ExtArgs>;
    oneMessage?: boolean | Prisma.Destinataires$oneMessageArgs<ExtArgs>;
}, ExtArgs["result"]["destinataires"]>;
export type DestinatairesSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    MessageUUID?: boolean;
    onError?: boolean;
    oneMembre?: boolean | Prisma.Destinataires$oneMembreArgs<ExtArgs>;
    oneMessage?: boolean | Prisma.Destinataires$oneMessageArgs<ExtArgs>;
}, ExtArgs["result"]["destinataires"]>;
export type DestinatairesSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    MessageUUID?: boolean;
    onError?: boolean;
    oneMembre?: boolean | Prisma.Destinataires$oneMembreArgs<ExtArgs>;
    oneMessage?: boolean | Prisma.Destinataires$oneMessageArgs<ExtArgs>;
}, ExtArgs["result"]["destinataires"]>;
export type DestinatairesSelectScalar = {
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    MessageUUID?: boolean;
    onError?: boolean;
};
export type DestinatairesOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"PK_UUID" | "MembreUUID" | "MessageUUID" | "onError", ExtArgs["result"]["destinataires"]>;
export type DestinatairesInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneMembre?: boolean | Prisma.Destinataires$oneMembreArgs<ExtArgs>;
    oneMessage?: boolean | Prisma.Destinataires$oneMessageArgs<ExtArgs>;
};
export type DestinatairesIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneMembre?: boolean | Prisma.Destinataires$oneMembreArgs<ExtArgs>;
    oneMessage?: boolean | Prisma.Destinataires$oneMessageArgs<ExtArgs>;
};
export type DestinatairesIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneMembre?: boolean | Prisma.Destinataires$oneMembreArgs<ExtArgs>;
    oneMessage?: boolean | Prisma.Destinataires$oneMessageArgs<ExtArgs>;
};
export type $DestinatairesPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Destinataires";
    objects: {
        oneMembre: Prisma.$MembresPayload<ExtArgs> | null;
        oneMessage: Prisma.$MessagesPayload<ExtArgs> | null;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        PK_UUID: string;
        MembreUUID: string | null;
        MessageUUID: string | null;
        onError: boolean;
    }, ExtArgs["result"]["destinataires"]>;
    composites: {};
};
export type DestinatairesGetPayload<S extends boolean | null | undefined | DestinatairesDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$DestinatairesPayload, S>;
export type DestinatairesCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<DestinatairesFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: DestinatairesCountAggregateInputType | true;
};
export interface DestinatairesDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Destinataires'];
        meta: {
            name: 'Destinataires';
        };
    };
    findUnique<T extends DestinatairesFindUniqueArgs>(args: Prisma.SelectSubset<T, DestinatairesFindUniqueArgs<ExtArgs>>): Prisma.Prisma__DestinatairesClient<runtime.Types.Result.GetResult<Prisma.$DestinatairesPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends DestinatairesFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, DestinatairesFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__DestinatairesClient<runtime.Types.Result.GetResult<Prisma.$DestinatairesPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends DestinatairesFindFirstArgs>(args?: Prisma.SelectSubset<T, DestinatairesFindFirstArgs<ExtArgs>>): Prisma.Prisma__DestinatairesClient<runtime.Types.Result.GetResult<Prisma.$DestinatairesPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends DestinatairesFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, DestinatairesFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__DestinatairesClient<runtime.Types.Result.GetResult<Prisma.$DestinatairesPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends DestinatairesFindManyArgs>(args?: Prisma.SelectSubset<T, DestinatairesFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$DestinatairesPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends DestinatairesCreateArgs>(args: Prisma.SelectSubset<T, DestinatairesCreateArgs<ExtArgs>>): Prisma.Prisma__DestinatairesClient<runtime.Types.Result.GetResult<Prisma.$DestinatairesPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends DestinatairesCreateManyArgs>(args?: Prisma.SelectSubset<T, DestinatairesCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends DestinatairesCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, DestinatairesCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$DestinatairesPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends DestinatairesDeleteArgs>(args: Prisma.SelectSubset<T, DestinatairesDeleteArgs<ExtArgs>>): Prisma.Prisma__DestinatairesClient<runtime.Types.Result.GetResult<Prisma.$DestinatairesPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends DestinatairesUpdateArgs>(args: Prisma.SelectSubset<T, DestinatairesUpdateArgs<ExtArgs>>): Prisma.Prisma__DestinatairesClient<runtime.Types.Result.GetResult<Prisma.$DestinatairesPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends DestinatairesDeleteManyArgs>(args?: Prisma.SelectSubset<T, DestinatairesDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends DestinatairesUpdateManyArgs>(args: Prisma.SelectSubset<T, DestinatairesUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends DestinatairesUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, DestinatairesUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$DestinatairesPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends DestinatairesUpsertArgs>(args: Prisma.SelectSubset<T, DestinatairesUpsertArgs<ExtArgs>>): Prisma.Prisma__DestinatairesClient<runtime.Types.Result.GetResult<Prisma.$DestinatairesPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends DestinatairesCountArgs>(args?: Prisma.Subset<T, DestinatairesCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], DestinatairesCountAggregateOutputType> : number>;
    aggregate<T extends DestinatairesAggregateArgs>(args: Prisma.Subset<T, DestinatairesAggregateArgs>): Prisma.PrismaPromise<GetDestinatairesAggregateType<T>>;
    groupBy<T extends DestinatairesGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: DestinatairesGroupByArgs['orderBy'];
    } : {
        orderBy?: DestinatairesGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, DestinatairesGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetDestinatairesGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: DestinatairesFieldRefs;
}
export interface Prisma__DestinatairesClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    oneMembre<T extends Prisma.Destinataires$oneMembreArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Destinataires$oneMembreArgs<ExtArgs>>): Prisma.Prisma__MembresClient<runtime.Types.Result.GetResult<Prisma.$MembresPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    oneMessage<T extends Prisma.Destinataires$oneMessageArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Destinataires$oneMessageArgs<ExtArgs>>): Prisma.Prisma__MessagesClient<runtime.Types.Result.GetResult<Prisma.$MessagesPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface DestinatairesFieldRefs {
    readonly PK_UUID: Prisma.FieldRef<"Destinataires", 'String'>;
    readonly MembreUUID: Prisma.FieldRef<"Destinataires", 'String'>;
    readonly MessageUUID: Prisma.FieldRef<"Destinataires", 'String'>;
    readonly onError: Prisma.FieldRef<"Destinataires", 'Boolean'>;
}
export type DestinatairesFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DestinatairesSelect<ExtArgs> | null;
    omit?: Prisma.DestinatairesOmit<ExtArgs> | null;
    include?: Prisma.DestinatairesInclude<ExtArgs> | null;
    where: Prisma.DestinatairesWhereUniqueInput;
};
export type DestinatairesFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DestinatairesSelect<ExtArgs> | null;
    omit?: Prisma.DestinatairesOmit<ExtArgs> | null;
    include?: Prisma.DestinatairesInclude<ExtArgs> | null;
    where: Prisma.DestinatairesWhereUniqueInput;
};
export type DestinatairesFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DestinatairesSelect<ExtArgs> | null;
    omit?: Prisma.DestinatairesOmit<ExtArgs> | null;
    include?: Prisma.DestinatairesInclude<ExtArgs> | null;
    where?: Prisma.DestinatairesWhereInput;
    orderBy?: Prisma.DestinatairesOrderByWithRelationInput | Prisma.DestinatairesOrderByWithRelationInput[];
    cursor?: Prisma.DestinatairesWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.DestinatairesScalarFieldEnum | Prisma.DestinatairesScalarFieldEnum[];
};
export type DestinatairesFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DestinatairesSelect<ExtArgs> | null;
    omit?: Prisma.DestinatairesOmit<ExtArgs> | null;
    include?: Prisma.DestinatairesInclude<ExtArgs> | null;
    where?: Prisma.DestinatairesWhereInput;
    orderBy?: Prisma.DestinatairesOrderByWithRelationInput | Prisma.DestinatairesOrderByWithRelationInput[];
    cursor?: Prisma.DestinatairesWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.DestinatairesScalarFieldEnum | Prisma.DestinatairesScalarFieldEnum[];
};
export type DestinatairesFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DestinatairesSelect<ExtArgs> | null;
    omit?: Prisma.DestinatairesOmit<ExtArgs> | null;
    include?: Prisma.DestinatairesInclude<ExtArgs> | null;
    where?: Prisma.DestinatairesWhereInput;
    orderBy?: Prisma.DestinatairesOrderByWithRelationInput | Prisma.DestinatairesOrderByWithRelationInput[];
    cursor?: Prisma.DestinatairesWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.DestinatairesScalarFieldEnum | Prisma.DestinatairesScalarFieldEnum[];
};
export type DestinatairesCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DestinatairesSelect<ExtArgs> | null;
    omit?: Prisma.DestinatairesOmit<ExtArgs> | null;
    include?: Prisma.DestinatairesInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.DestinatairesCreateInput, Prisma.DestinatairesUncheckedCreateInput>;
};
export type DestinatairesCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.DestinatairesCreateManyInput | Prisma.DestinatairesCreateManyInput[];
    skipDuplicates?: boolean;
};
export type DestinatairesCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DestinatairesSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.DestinatairesOmit<ExtArgs> | null;
    data: Prisma.DestinatairesCreateManyInput | Prisma.DestinatairesCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.DestinatairesIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type DestinatairesUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DestinatairesSelect<ExtArgs> | null;
    omit?: Prisma.DestinatairesOmit<ExtArgs> | null;
    include?: Prisma.DestinatairesInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.DestinatairesUpdateInput, Prisma.DestinatairesUncheckedUpdateInput>;
    where: Prisma.DestinatairesWhereUniqueInput;
};
export type DestinatairesUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.DestinatairesUpdateManyMutationInput, Prisma.DestinatairesUncheckedUpdateManyInput>;
    where?: Prisma.DestinatairesWhereInput;
    limit?: number;
};
export type DestinatairesUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DestinatairesSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.DestinatairesOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.DestinatairesUpdateManyMutationInput, Prisma.DestinatairesUncheckedUpdateManyInput>;
    where?: Prisma.DestinatairesWhereInput;
    limit?: number;
    include?: Prisma.DestinatairesIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type DestinatairesUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DestinatairesSelect<ExtArgs> | null;
    omit?: Prisma.DestinatairesOmit<ExtArgs> | null;
    include?: Prisma.DestinatairesInclude<ExtArgs> | null;
    where: Prisma.DestinatairesWhereUniqueInput;
    create: Prisma.XOR<Prisma.DestinatairesCreateInput, Prisma.DestinatairesUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.DestinatairesUpdateInput, Prisma.DestinatairesUncheckedUpdateInput>;
};
export type DestinatairesDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DestinatairesSelect<ExtArgs> | null;
    omit?: Prisma.DestinatairesOmit<ExtArgs> | null;
    include?: Prisma.DestinatairesInclude<ExtArgs> | null;
    where: Prisma.DestinatairesWhereUniqueInput;
};
export type DestinatairesDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.DestinatairesWhereInput;
    limit?: number;
};
export type Destinataires$oneMembreArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MembresSelect<ExtArgs> | null;
    omit?: Prisma.MembresOmit<ExtArgs> | null;
    include?: Prisma.MembresInclude<ExtArgs> | null;
    where?: Prisma.MembresWhereInput;
};
export type Destinataires$oneMessageArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MessagesSelect<ExtArgs> | null;
    omit?: Prisma.MessagesOmit<ExtArgs> | null;
    include?: Prisma.MessagesInclude<ExtArgs> | null;
    where?: Prisma.MessagesWhereInput;
};
export type DestinatairesDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DestinatairesSelect<ExtArgs> | null;
    omit?: Prisma.DestinatairesOmit<ExtArgs> | null;
    include?: Prisma.DestinatairesInclude<ExtArgs> | null;
};
