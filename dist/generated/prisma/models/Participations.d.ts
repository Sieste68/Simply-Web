import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type ParticipationsModel = runtime.Types.Result.DefaultSelection<Prisma.$ParticipationsPayload>;
export type AggregateParticipations = {
    _count: ParticipationsCountAggregateOutputType | null;
    _min: ParticipationsMinAggregateOutputType | null;
    _max: ParticipationsMaxAggregateOutputType | null;
};
export type ParticipationsMinAggregateOutputType = {
    PK_UUID: string | null;
    MembreUUID: string | null;
    ActiviteUUID: string | null;
    Present: boolean | null;
    Detail: string | null;
    DatePresta: Date | null;
};
export type ParticipationsMaxAggregateOutputType = {
    PK_UUID: string | null;
    MembreUUID: string | null;
    ActiviteUUID: string | null;
    Present: boolean | null;
    Detail: string | null;
    DatePresta: Date | null;
};
export type ParticipationsCountAggregateOutputType = {
    PK_UUID: number;
    MembreUUID: number;
    ActiviteUUID: number;
    Present: number;
    Detail: number;
    DatePresta: number;
    _all: number;
};
export type ParticipationsMinAggregateInputType = {
    PK_UUID?: true;
    MembreUUID?: true;
    ActiviteUUID?: true;
    Present?: true;
    Detail?: true;
    DatePresta?: true;
};
export type ParticipationsMaxAggregateInputType = {
    PK_UUID?: true;
    MembreUUID?: true;
    ActiviteUUID?: true;
    Present?: true;
    Detail?: true;
    DatePresta?: true;
};
export type ParticipationsCountAggregateInputType = {
    PK_UUID?: true;
    MembreUUID?: true;
    ActiviteUUID?: true;
    Present?: true;
    Detail?: true;
    DatePresta?: true;
    _all?: true;
};
export type ParticipationsAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ParticipationsWhereInput;
    orderBy?: Prisma.ParticipationsOrderByWithRelationInput | Prisma.ParticipationsOrderByWithRelationInput[];
    cursor?: Prisma.ParticipationsWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | ParticipationsCountAggregateInputType;
    _min?: ParticipationsMinAggregateInputType;
    _max?: ParticipationsMaxAggregateInputType;
};
export type GetParticipationsAggregateType<T extends ParticipationsAggregateArgs> = {
    [P in keyof T & keyof AggregateParticipations]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateParticipations[P]> : Prisma.GetScalarType<T[P], AggregateParticipations[P]>;
};
export type ParticipationsGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ParticipationsWhereInput;
    orderBy?: Prisma.ParticipationsOrderByWithAggregationInput | Prisma.ParticipationsOrderByWithAggregationInput[];
    by: Prisma.ParticipationsScalarFieldEnum[] | Prisma.ParticipationsScalarFieldEnum;
    having?: Prisma.ParticipationsScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: ParticipationsCountAggregateInputType | true;
    _min?: ParticipationsMinAggregateInputType;
    _max?: ParticipationsMaxAggregateInputType;
};
export type ParticipationsGroupByOutputType = {
    PK_UUID: string;
    MembreUUID: string | null;
    ActiviteUUID: string | null;
    Present: boolean;
    Detail: string | null;
    DatePresta: Date | null;
    _count: ParticipationsCountAggregateOutputType | null;
    _min: ParticipationsMinAggregateOutputType | null;
    _max: ParticipationsMaxAggregateOutputType | null;
};
export type GetParticipationsGroupByPayload<T extends ParticipationsGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<ParticipationsGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof ParticipationsGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], ParticipationsGroupByOutputType[P]> : Prisma.GetScalarType<T[P], ParticipationsGroupByOutputType[P]>;
}>>;
export type ParticipationsWhereInput = {
    AND?: Prisma.ParticipationsWhereInput | Prisma.ParticipationsWhereInput[];
    OR?: Prisma.ParticipationsWhereInput[];
    NOT?: Prisma.ParticipationsWhereInput | Prisma.ParticipationsWhereInput[];
    PK_UUID?: Prisma.StringFilter<"Participations"> | string;
    MembreUUID?: Prisma.StringNullableFilter<"Participations"> | string | null;
    ActiviteUUID?: Prisma.StringNullableFilter<"Participations"> | string | null;
    Present?: Prisma.BoolFilter<"Participations"> | boolean;
    Detail?: Prisma.StringNullableFilter<"Participations"> | string | null;
    DatePresta?: Prisma.DateTimeNullableFilter<"Participations"> | Date | string | null;
    oneMembre?: Prisma.XOR<Prisma.MembresNullableScalarRelationFilter, Prisma.MembresWhereInput> | null;
    oneActivite?: Prisma.XOR<Prisma.ActivitesNullableScalarRelationFilter, Prisma.ActivitesWhereInput> | null;
};
export type ParticipationsOrderByWithRelationInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    ActiviteUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    Present?: Prisma.SortOrder;
    Detail?: Prisma.SortOrderInput | Prisma.SortOrder;
    DatePresta?: Prisma.SortOrderInput | Prisma.SortOrder;
    oneMembre?: Prisma.MembresOrderByWithRelationInput;
    oneActivite?: Prisma.ActivitesOrderByWithRelationInput;
};
export type ParticipationsWhereUniqueInput = Prisma.AtLeast<{
    PK_UUID?: string;
    AND?: Prisma.ParticipationsWhereInput | Prisma.ParticipationsWhereInput[];
    OR?: Prisma.ParticipationsWhereInput[];
    NOT?: Prisma.ParticipationsWhereInput | Prisma.ParticipationsWhereInput[];
    MembreUUID?: Prisma.StringNullableFilter<"Participations"> | string | null;
    ActiviteUUID?: Prisma.StringNullableFilter<"Participations"> | string | null;
    Present?: Prisma.BoolFilter<"Participations"> | boolean;
    Detail?: Prisma.StringNullableFilter<"Participations"> | string | null;
    DatePresta?: Prisma.DateTimeNullableFilter<"Participations"> | Date | string | null;
    oneMembre?: Prisma.XOR<Prisma.MembresNullableScalarRelationFilter, Prisma.MembresWhereInput> | null;
    oneActivite?: Prisma.XOR<Prisma.ActivitesNullableScalarRelationFilter, Prisma.ActivitesWhereInput> | null;
}, "PK_UUID">;
export type ParticipationsOrderByWithAggregationInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    ActiviteUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    Present?: Prisma.SortOrder;
    Detail?: Prisma.SortOrderInput | Prisma.SortOrder;
    DatePresta?: Prisma.SortOrderInput | Prisma.SortOrder;
    _count?: Prisma.ParticipationsCountOrderByAggregateInput;
    _max?: Prisma.ParticipationsMaxOrderByAggregateInput;
    _min?: Prisma.ParticipationsMinOrderByAggregateInput;
};
export type ParticipationsScalarWhereWithAggregatesInput = {
    AND?: Prisma.ParticipationsScalarWhereWithAggregatesInput | Prisma.ParticipationsScalarWhereWithAggregatesInput[];
    OR?: Prisma.ParticipationsScalarWhereWithAggregatesInput[];
    NOT?: Prisma.ParticipationsScalarWhereWithAggregatesInput | Prisma.ParticipationsScalarWhereWithAggregatesInput[];
    PK_UUID?: Prisma.StringWithAggregatesFilter<"Participations"> | string;
    MembreUUID?: Prisma.StringNullableWithAggregatesFilter<"Participations"> | string | null;
    ActiviteUUID?: Prisma.StringNullableWithAggregatesFilter<"Participations"> | string | null;
    Present?: Prisma.BoolWithAggregatesFilter<"Participations"> | boolean;
    Detail?: Prisma.StringNullableWithAggregatesFilter<"Participations"> | string | null;
    DatePresta?: Prisma.DateTimeNullableWithAggregatesFilter<"Participations"> | Date | string | null;
};
export type ParticipationsCreateInput = {
    PK_UUID: string;
    Present?: boolean;
    Detail?: string | null;
    DatePresta?: Date | string | null;
    oneMembre?: Prisma.MembresCreateNestedOneWithoutAllParticipationsInput;
    oneActivite?: Prisma.ActivitesCreateNestedOneWithoutAllParticipationsInput;
};
export type ParticipationsUncheckedCreateInput = {
    PK_UUID: string;
    MembreUUID?: string | null;
    ActiviteUUID?: string | null;
    Present?: boolean;
    Detail?: string | null;
    DatePresta?: Date | string | null;
};
export type ParticipationsUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Present?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    Detail?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DatePresta?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    oneMembre?: Prisma.MembresUpdateOneWithoutAllParticipationsNestedInput;
    oneActivite?: Prisma.ActivitesUpdateOneWithoutAllParticipationsNestedInput;
};
export type ParticipationsUncheckedUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    ActiviteUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Present?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    Detail?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DatePresta?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
};
export type ParticipationsCreateManyInput = {
    PK_UUID: string;
    MembreUUID?: string | null;
    ActiviteUUID?: string | null;
    Present?: boolean;
    Detail?: string | null;
    DatePresta?: Date | string | null;
};
export type ParticipationsUpdateManyMutationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Present?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    Detail?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DatePresta?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
};
export type ParticipationsUncheckedUpdateManyInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    ActiviteUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Present?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    Detail?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DatePresta?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
};
export type ParticipationsListRelationFilter = {
    every?: Prisma.ParticipationsWhereInput;
    some?: Prisma.ParticipationsWhereInput;
    none?: Prisma.ParticipationsWhereInput;
};
export type ParticipationsOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type ParticipationsCountOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
    ActiviteUUID?: Prisma.SortOrder;
    Present?: Prisma.SortOrder;
    Detail?: Prisma.SortOrder;
    DatePresta?: Prisma.SortOrder;
};
export type ParticipationsMaxOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
    ActiviteUUID?: Prisma.SortOrder;
    Present?: Prisma.SortOrder;
    Detail?: Prisma.SortOrder;
    DatePresta?: Prisma.SortOrder;
};
export type ParticipationsMinOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
    ActiviteUUID?: Prisma.SortOrder;
    Present?: Prisma.SortOrder;
    Detail?: Prisma.SortOrder;
    DatePresta?: Prisma.SortOrder;
};
export type ParticipationsCreateNestedManyWithoutOneMembreInput = {
    create?: Prisma.XOR<Prisma.ParticipationsCreateWithoutOneMembreInput, Prisma.ParticipationsUncheckedCreateWithoutOneMembreInput> | Prisma.ParticipationsCreateWithoutOneMembreInput[] | Prisma.ParticipationsUncheckedCreateWithoutOneMembreInput[];
    connectOrCreate?: Prisma.ParticipationsCreateOrConnectWithoutOneMembreInput | Prisma.ParticipationsCreateOrConnectWithoutOneMembreInput[];
    createMany?: Prisma.ParticipationsCreateManyOneMembreInputEnvelope;
    connect?: Prisma.ParticipationsWhereUniqueInput | Prisma.ParticipationsWhereUniqueInput[];
};
export type ParticipationsUncheckedCreateNestedManyWithoutOneMembreInput = {
    create?: Prisma.XOR<Prisma.ParticipationsCreateWithoutOneMembreInput, Prisma.ParticipationsUncheckedCreateWithoutOneMembreInput> | Prisma.ParticipationsCreateWithoutOneMembreInput[] | Prisma.ParticipationsUncheckedCreateWithoutOneMembreInput[];
    connectOrCreate?: Prisma.ParticipationsCreateOrConnectWithoutOneMembreInput | Prisma.ParticipationsCreateOrConnectWithoutOneMembreInput[];
    createMany?: Prisma.ParticipationsCreateManyOneMembreInputEnvelope;
    connect?: Prisma.ParticipationsWhereUniqueInput | Prisma.ParticipationsWhereUniqueInput[];
};
export type ParticipationsUpdateManyWithoutOneMembreNestedInput = {
    create?: Prisma.XOR<Prisma.ParticipationsCreateWithoutOneMembreInput, Prisma.ParticipationsUncheckedCreateWithoutOneMembreInput> | Prisma.ParticipationsCreateWithoutOneMembreInput[] | Prisma.ParticipationsUncheckedCreateWithoutOneMembreInput[];
    connectOrCreate?: Prisma.ParticipationsCreateOrConnectWithoutOneMembreInput | Prisma.ParticipationsCreateOrConnectWithoutOneMembreInput[];
    upsert?: Prisma.ParticipationsUpsertWithWhereUniqueWithoutOneMembreInput | Prisma.ParticipationsUpsertWithWhereUniqueWithoutOneMembreInput[];
    createMany?: Prisma.ParticipationsCreateManyOneMembreInputEnvelope;
    set?: Prisma.ParticipationsWhereUniqueInput | Prisma.ParticipationsWhereUniqueInput[];
    disconnect?: Prisma.ParticipationsWhereUniqueInput | Prisma.ParticipationsWhereUniqueInput[];
    delete?: Prisma.ParticipationsWhereUniqueInput | Prisma.ParticipationsWhereUniqueInput[];
    connect?: Prisma.ParticipationsWhereUniqueInput | Prisma.ParticipationsWhereUniqueInput[];
    update?: Prisma.ParticipationsUpdateWithWhereUniqueWithoutOneMembreInput | Prisma.ParticipationsUpdateWithWhereUniqueWithoutOneMembreInput[];
    updateMany?: Prisma.ParticipationsUpdateManyWithWhereWithoutOneMembreInput | Prisma.ParticipationsUpdateManyWithWhereWithoutOneMembreInput[];
    deleteMany?: Prisma.ParticipationsScalarWhereInput | Prisma.ParticipationsScalarWhereInput[];
};
export type ParticipationsUncheckedUpdateManyWithoutOneMembreNestedInput = {
    create?: Prisma.XOR<Prisma.ParticipationsCreateWithoutOneMembreInput, Prisma.ParticipationsUncheckedCreateWithoutOneMembreInput> | Prisma.ParticipationsCreateWithoutOneMembreInput[] | Prisma.ParticipationsUncheckedCreateWithoutOneMembreInput[];
    connectOrCreate?: Prisma.ParticipationsCreateOrConnectWithoutOneMembreInput | Prisma.ParticipationsCreateOrConnectWithoutOneMembreInput[];
    upsert?: Prisma.ParticipationsUpsertWithWhereUniqueWithoutOneMembreInput | Prisma.ParticipationsUpsertWithWhereUniqueWithoutOneMembreInput[];
    createMany?: Prisma.ParticipationsCreateManyOneMembreInputEnvelope;
    set?: Prisma.ParticipationsWhereUniqueInput | Prisma.ParticipationsWhereUniqueInput[];
    disconnect?: Prisma.ParticipationsWhereUniqueInput | Prisma.ParticipationsWhereUniqueInput[];
    delete?: Prisma.ParticipationsWhereUniqueInput | Prisma.ParticipationsWhereUniqueInput[];
    connect?: Prisma.ParticipationsWhereUniqueInput | Prisma.ParticipationsWhereUniqueInput[];
    update?: Prisma.ParticipationsUpdateWithWhereUniqueWithoutOneMembreInput | Prisma.ParticipationsUpdateWithWhereUniqueWithoutOneMembreInput[];
    updateMany?: Prisma.ParticipationsUpdateManyWithWhereWithoutOneMembreInput | Prisma.ParticipationsUpdateManyWithWhereWithoutOneMembreInput[];
    deleteMany?: Prisma.ParticipationsScalarWhereInput | Prisma.ParticipationsScalarWhereInput[];
};
export type ParticipationsCreateNestedManyWithoutOneActiviteInput = {
    create?: Prisma.XOR<Prisma.ParticipationsCreateWithoutOneActiviteInput, Prisma.ParticipationsUncheckedCreateWithoutOneActiviteInput> | Prisma.ParticipationsCreateWithoutOneActiviteInput[] | Prisma.ParticipationsUncheckedCreateWithoutOneActiviteInput[];
    connectOrCreate?: Prisma.ParticipationsCreateOrConnectWithoutOneActiviteInput | Prisma.ParticipationsCreateOrConnectWithoutOneActiviteInput[];
    createMany?: Prisma.ParticipationsCreateManyOneActiviteInputEnvelope;
    connect?: Prisma.ParticipationsWhereUniqueInput | Prisma.ParticipationsWhereUniqueInput[];
};
export type ParticipationsUncheckedCreateNestedManyWithoutOneActiviteInput = {
    create?: Prisma.XOR<Prisma.ParticipationsCreateWithoutOneActiviteInput, Prisma.ParticipationsUncheckedCreateWithoutOneActiviteInput> | Prisma.ParticipationsCreateWithoutOneActiviteInput[] | Prisma.ParticipationsUncheckedCreateWithoutOneActiviteInput[];
    connectOrCreate?: Prisma.ParticipationsCreateOrConnectWithoutOneActiviteInput | Prisma.ParticipationsCreateOrConnectWithoutOneActiviteInput[];
    createMany?: Prisma.ParticipationsCreateManyOneActiviteInputEnvelope;
    connect?: Prisma.ParticipationsWhereUniqueInput | Prisma.ParticipationsWhereUniqueInput[];
};
export type ParticipationsUpdateManyWithoutOneActiviteNestedInput = {
    create?: Prisma.XOR<Prisma.ParticipationsCreateWithoutOneActiviteInput, Prisma.ParticipationsUncheckedCreateWithoutOneActiviteInput> | Prisma.ParticipationsCreateWithoutOneActiviteInput[] | Prisma.ParticipationsUncheckedCreateWithoutOneActiviteInput[];
    connectOrCreate?: Prisma.ParticipationsCreateOrConnectWithoutOneActiviteInput | Prisma.ParticipationsCreateOrConnectWithoutOneActiviteInput[];
    upsert?: Prisma.ParticipationsUpsertWithWhereUniqueWithoutOneActiviteInput | Prisma.ParticipationsUpsertWithWhereUniqueWithoutOneActiviteInput[];
    createMany?: Prisma.ParticipationsCreateManyOneActiviteInputEnvelope;
    set?: Prisma.ParticipationsWhereUniqueInput | Prisma.ParticipationsWhereUniqueInput[];
    disconnect?: Prisma.ParticipationsWhereUniqueInput | Prisma.ParticipationsWhereUniqueInput[];
    delete?: Prisma.ParticipationsWhereUniqueInput | Prisma.ParticipationsWhereUniqueInput[];
    connect?: Prisma.ParticipationsWhereUniqueInput | Prisma.ParticipationsWhereUniqueInput[];
    update?: Prisma.ParticipationsUpdateWithWhereUniqueWithoutOneActiviteInput | Prisma.ParticipationsUpdateWithWhereUniqueWithoutOneActiviteInput[];
    updateMany?: Prisma.ParticipationsUpdateManyWithWhereWithoutOneActiviteInput | Prisma.ParticipationsUpdateManyWithWhereWithoutOneActiviteInput[];
    deleteMany?: Prisma.ParticipationsScalarWhereInput | Prisma.ParticipationsScalarWhereInput[];
};
export type ParticipationsUncheckedUpdateManyWithoutOneActiviteNestedInput = {
    create?: Prisma.XOR<Prisma.ParticipationsCreateWithoutOneActiviteInput, Prisma.ParticipationsUncheckedCreateWithoutOneActiviteInput> | Prisma.ParticipationsCreateWithoutOneActiviteInput[] | Prisma.ParticipationsUncheckedCreateWithoutOneActiviteInput[];
    connectOrCreate?: Prisma.ParticipationsCreateOrConnectWithoutOneActiviteInput | Prisma.ParticipationsCreateOrConnectWithoutOneActiviteInput[];
    upsert?: Prisma.ParticipationsUpsertWithWhereUniqueWithoutOneActiviteInput | Prisma.ParticipationsUpsertWithWhereUniqueWithoutOneActiviteInput[];
    createMany?: Prisma.ParticipationsCreateManyOneActiviteInputEnvelope;
    set?: Prisma.ParticipationsWhereUniqueInput | Prisma.ParticipationsWhereUniqueInput[];
    disconnect?: Prisma.ParticipationsWhereUniqueInput | Prisma.ParticipationsWhereUniqueInput[];
    delete?: Prisma.ParticipationsWhereUniqueInput | Prisma.ParticipationsWhereUniqueInput[];
    connect?: Prisma.ParticipationsWhereUniqueInput | Prisma.ParticipationsWhereUniqueInput[];
    update?: Prisma.ParticipationsUpdateWithWhereUniqueWithoutOneActiviteInput | Prisma.ParticipationsUpdateWithWhereUniqueWithoutOneActiviteInput[];
    updateMany?: Prisma.ParticipationsUpdateManyWithWhereWithoutOneActiviteInput | Prisma.ParticipationsUpdateManyWithWhereWithoutOneActiviteInput[];
    deleteMany?: Prisma.ParticipationsScalarWhereInput | Prisma.ParticipationsScalarWhereInput[];
};
export type ParticipationsCreateWithoutOneMembreInput = {
    PK_UUID: string;
    Present?: boolean;
    Detail?: string | null;
    DatePresta?: Date | string | null;
    oneActivite?: Prisma.ActivitesCreateNestedOneWithoutAllParticipationsInput;
};
export type ParticipationsUncheckedCreateWithoutOneMembreInput = {
    PK_UUID: string;
    ActiviteUUID?: string | null;
    Present?: boolean;
    Detail?: string | null;
    DatePresta?: Date | string | null;
};
export type ParticipationsCreateOrConnectWithoutOneMembreInput = {
    where: Prisma.ParticipationsWhereUniqueInput;
    create: Prisma.XOR<Prisma.ParticipationsCreateWithoutOneMembreInput, Prisma.ParticipationsUncheckedCreateWithoutOneMembreInput>;
};
export type ParticipationsCreateManyOneMembreInputEnvelope = {
    data: Prisma.ParticipationsCreateManyOneMembreInput | Prisma.ParticipationsCreateManyOneMembreInput[];
    skipDuplicates?: boolean;
};
export type ParticipationsUpsertWithWhereUniqueWithoutOneMembreInput = {
    where: Prisma.ParticipationsWhereUniqueInput;
    update: Prisma.XOR<Prisma.ParticipationsUpdateWithoutOneMembreInput, Prisma.ParticipationsUncheckedUpdateWithoutOneMembreInput>;
    create: Prisma.XOR<Prisma.ParticipationsCreateWithoutOneMembreInput, Prisma.ParticipationsUncheckedCreateWithoutOneMembreInput>;
};
export type ParticipationsUpdateWithWhereUniqueWithoutOneMembreInput = {
    where: Prisma.ParticipationsWhereUniqueInput;
    data: Prisma.XOR<Prisma.ParticipationsUpdateWithoutOneMembreInput, Prisma.ParticipationsUncheckedUpdateWithoutOneMembreInput>;
};
export type ParticipationsUpdateManyWithWhereWithoutOneMembreInput = {
    where: Prisma.ParticipationsScalarWhereInput;
    data: Prisma.XOR<Prisma.ParticipationsUpdateManyMutationInput, Prisma.ParticipationsUncheckedUpdateManyWithoutOneMembreInput>;
};
export type ParticipationsScalarWhereInput = {
    AND?: Prisma.ParticipationsScalarWhereInput | Prisma.ParticipationsScalarWhereInput[];
    OR?: Prisma.ParticipationsScalarWhereInput[];
    NOT?: Prisma.ParticipationsScalarWhereInput | Prisma.ParticipationsScalarWhereInput[];
    PK_UUID?: Prisma.StringFilter<"Participations"> | string;
    MembreUUID?: Prisma.StringNullableFilter<"Participations"> | string | null;
    ActiviteUUID?: Prisma.StringNullableFilter<"Participations"> | string | null;
    Present?: Prisma.BoolFilter<"Participations"> | boolean;
    Detail?: Prisma.StringNullableFilter<"Participations"> | string | null;
    DatePresta?: Prisma.DateTimeNullableFilter<"Participations"> | Date | string | null;
};
export type ParticipationsCreateWithoutOneActiviteInput = {
    PK_UUID: string;
    Present?: boolean;
    Detail?: string | null;
    DatePresta?: Date | string | null;
    oneMembre?: Prisma.MembresCreateNestedOneWithoutAllParticipationsInput;
};
export type ParticipationsUncheckedCreateWithoutOneActiviteInput = {
    PK_UUID: string;
    MembreUUID?: string | null;
    Present?: boolean;
    Detail?: string | null;
    DatePresta?: Date | string | null;
};
export type ParticipationsCreateOrConnectWithoutOneActiviteInput = {
    where: Prisma.ParticipationsWhereUniqueInput;
    create: Prisma.XOR<Prisma.ParticipationsCreateWithoutOneActiviteInput, Prisma.ParticipationsUncheckedCreateWithoutOneActiviteInput>;
};
export type ParticipationsCreateManyOneActiviteInputEnvelope = {
    data: Prisma.ParticipationsCreateManyOneActiviteInput | Prisma.ParticipationsCreateManyOneActiviteInput[];
    skipDuplicates?: boolean;
};
export type ParticipationsUpsertWithWhereUniqueWithoutOneActiviteInput = {
    where: Prisma.ParticipationsWhereUniqueInput;
    update: Prisma.XOR<Prisma.ParticipationsUpdateWithoutOneActiviteInput, Prisma.ParticipationsUncheckedUpdateWithoutOneActiviteInput>;
    create: Prisma.XOR<Prisma.ParticipationsCreateWithoutOneActiviteInput, Prisma.ParticipationsUncheckedCreateWithoutOneActiviteInput>;
};
export type ParticipationsUpdateWithWhereUniqueWithoutOneActiviteInput = {
    where: Prisma.ParticipationsWhereUniqueInput;
    data: Prisma.XOR<Prisma.ParticipationsUpdateWithoutOneActiviteInput, Prisma.ParticipationsUncheckedUpdateWithoutOneActiviteInput>;
};
export type ParticipationsUpdateManyWithWhereWithoutOneActiviteInput = {
    where: Prisma.ParticipationsScalarWhereInput;
    data: Prisma.XOR<Prisma.ParticipationsUpdateManyMutationInput, Prisma.ParticipationsUncheckedUpdateManyWithoutOneActiviteInput>;
};
export type ParticipationsCreateManyOneMembreInput = {
    PK_UUID: string;
    ActiviteUUID?: string | null;
    Present?: boolean;
    Detail?: string | null;
    DatePresta?: Date | string | null;
};
export type ParticipationsUpdateWithoutOneMembreInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Present?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    Detail?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DatePresta?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    oneActivite?: Prisma.ActivitesUpdateOneWithoutAllParticipationsNestedInput;
};
export type ParticipationsUncheckedUpdateWithoutOneMembreInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    ActiviteUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Present?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    Detail?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DatePresta?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
};
export type ParticipationsUncheckedUpdateManyWithoutOneMembreInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    ActiviteUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Present?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    Detail?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DatePresta?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
};
export type ParticipationsCreateManyOneActiviteInput = {
    PK_UUID: string;
    MembreUUID?: string | null;
    Present?: boolean;
    Detail?: string | null;
    DatePresta?: Date | string | null;
};
export type ParticipationsUpdateWithoutOneActiviteInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Present?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    Detail?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DatePresta?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    oneMembre?: Prisma.MembresUpdateOneWithoutAllParticipationsNestedInput;
};
export type ParticipationsUncheckedUpdateWithoutOneActiviteInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Present?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    Detail?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DatePresta?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
};
export type ParticipationsUncheckedUpdateManyWithoutOneActiviteInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Present?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    Detail?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    DatePresta?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
};
export type ParticipationsSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    ActiviteUUID?: boolean;
    Present?: boolean;
    Detail?: boolean;
    DatePresta?: boolean;
    oneMembre?: boolean | Prisma.Participations$oneMembreArgs<ExtArgs>;
    oneActivite?: boolean | Prisma.Participations$oneActiviteArgs<ExtArgs>;
}, ExtArgs["result"]["participations"]>;
export type ParticipationsSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    ActiviteUUID?: boolean;
    Present?: boolean;
    Detail?: boolean;
    DatePresta?: boolean;
    oneMembre?: boolean | Prisma.Participations$oneMembreArgs<ExtArgs>;
    oneActivite?: boolean | Prisma.Participations$oneActiviteArgs<ExtArgs>;
}, ExtArgs["result"]["participations"]>;
export type ParticipationsSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    ActiviteUUID?: boolean;
    Present?: boolean;
    Detail?: boolean;
    DatePresta?: boolean;
    oneMembre?: boolean | Prisma.Participations$oneMembreArgs<ExtArgs>;
    oneActivite?: boolean | Prisma.Participations$oneActiviteArgs<ExtArgs>;
}, ExtArgs["result"]["participations"]>;
export type ParticipationsSelectScalar = {
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    ActiviteUUID?: boolean;
    Present?: boolean;
    Detail?: boolean;
    DatePresta?: boolean;
};
export type ParticipationsOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"PK_UUID" | "MembreUUID" | "ActiviteUUID" | "Present" | "Detail" | "DatePresta", ExtArgs["result"]["participations"]>;
export type ParticipationsInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneMembre?: boolean | Prisma.Participations$oneMembreArgs<ExtArgs>;
    oneActivite?: boolean | Prisma.Participations$oneActiviteArgs<ExtArgs>;
};
export type ParticipationsIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneMembre?: boolean | Prisma.Participations$oneMembreArgs<ExtArgs>;
    oneActivite?: boolean | Prisma.Participations$oneActiviteArgs<ExtArgs>;
};
export type ParticipationsIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneMembre?: boolean | Prisma.Participations$oneMembreArgs<ExtArgs>;
    oneActivite?: boolean | Prisma.Participations$oneActiviteArgs<ExtArgs>;
};
export type $ParticipationsPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Participations";
    objects: {
        oneMembre: Prisma.$MembresPayload<ExtArgs> | null;
        oneActivite: Prisma.$ActivitesPayload<ExtArgs> | null;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        PK_UUID: string;
        MembreUUID: string | null;
        ActiviteUUID: string | null;
        Present: boolean;
        Detail: string | null;
        DatePresta: Date | null;
    }, ExtArgs["result"]["participations"]>;
    composites: {};
};
export type ParticipationsGetPayload<S extends boolean | null | undefined | ParticipationsDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$ParticipationsPayload, S>;
export type ParticipationsCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<ParticipationsFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: ParticipationsCountAggregateInputType | true;
};
export interface ParticipationsDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Participations'];
        meta: {
            name: 'Participations';
        };
    };
    findUnique<T extends ParticipationsFindUniqueArgs>(args: Prisma.SelectSubset<T, ParticipationsFindUniqueArgs<ExtArgs>>): Prisma.Prisma__ParticipationsClient<runtime.Types.Result.GetResult<Prisma.$ParticipationsPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends ParticipationsFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, ParticipationsFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__ParticipationsClient<runtime.Types.Result.GetResult<Prisma.$ParticipationsPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends ParticipationsFindFirstArgs>(args?: Prisma.SelectSubset<T, ParticipationsFindFirstArgs<ExtArgs>>): Prisma.Prisma__ParticipationsClient<runtime.Types.Result.GetResult<Prisma.$ParticipationsPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends ParticipationsFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, ParticipationsFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__ParticipationsClient<runtime.Types.Result.GetResult<Prisma.$ParticipationsPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends ParticipationsFindManyArgs>(args?: Prisma.SelectSubset<T, ParticipationsFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ParticipationsPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends ParticipationsCreateArgs>(args: Prisma.SelectSubset<T, ParticipationsCreateArgs<ExtArgs>>): Prisma.Prisma__ParticipationsClient<runtime.Types.Result.GetResult<Prisma.$ParticipationsPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends ParticipationsCreateManyArgs>(args?: Prisma.SelectSubset<T, ParticipationsCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends ParticipationsCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, ParticipationsCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ParticipationsPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends ParticipationsDeleteArgs>(args: Prisma.SelectSubset<T, ParticipationsDeleteArgs<ExtArgs>>): Prisma.Prisma__ParticipationsClient<runtime.Types.Result.GetResult<Prisma.$ParticipationsPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends ParticipationsUpdateArgs>(args: Prisma.SelectSubset<T, ParticipationsUpdateArgs<ExtArgs>>): Prisma.Prisma__ParticipationsClient<runtime.Types.Result.GetResult<Prisma.$ParticipationsPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends ParticipationsDeleteManyArgs>(args?: Prisma.SelectSubset<T, ParticipationsDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends ParticipationsUpdateManyArgs>(args: Prisma.SelectSubset<T, ParticipationsUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends ParticipationsUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, ParticipationsUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ParticipationsPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends ParticipationsUpsertArgs>(args: Prisma.SelectSubset<T, ParticipationsUpsertArgs<ExtArgs>>): Prisma.Prisma__ParticipationsClient<runtime.Types.Result.GetResult<Prisma.$ParticipationsPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends ParticipationsCountArgs>(args?: Prisma.Subset<T, ParticipationsCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], ParticipationsCountAggregateOutputType> : number>;
    aggregate<T extends ParticipationsAggregateArgs>(args: Prisma.Subset<T, ParticipationsAggregateArgs>): Prisma.PrismaPromise<GetParticipationsAggregateType<T>>;
    groupBy<T extends ParticipationsGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: ParticipationsGroupByArgs['orderBy'];
    } : {
        orderBy?: ParticipationsGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, ParticipationsGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetParticipationsGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: ParticipationsFieldRefs;
}
export interface Prisma__ParticipationsClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    oneMembre<T extends Prisma.Participations$oneMembreArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Participations$oneMembreArgs<ExtArgs>>): Prisma.Prisma__MembresClient<runtime.Types.Result.GetResult<Prisma.$MembresPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    oneActivite<T extends Prisma.Participations$oneActiviteArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Participations$oneActiviteArgs<ExtArgs>>): Prisma.Prisma__ActivitesClient<runtime.Types.Result.GetResult<Prisma.$ActivitesPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface ParticipationsFieldRefs {
    readonly PK_UUID: Prisma.FieldRef<"Participations", 'String'>;
    readonly MembreUUID: Prisma.FieldRef<"Participations", 'String'>;
    readonly ActiviteUUID: Prisma.FieldRef<"Participations", 'String'>;
    readonly Present: Prisma.FieldRef<"Participations", 'Boolean'>;
    readonly Detail: Prisma.FieldRef<"Participations", 'String'>;
    readonly DatePresta: Prisma.FieldRef<"Participations", 'DateTime'>;
}
export type ParticipationsFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ParticipationsSelect<ExtArgs> | null;
    omit?: Prisma.ParticipationsOmit<ExtArgs> | null;
    include?: Prisma.ParticipationsInclude<ExtArgs> | null;
    where: Prisma.ParticipationsWhereUniqueInput;
};
export type ParticipationsFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ParticipationsSelect<ExtArgs> | null;
    omit?: Prisma.ParticipationsOmit<ExtArgs> | null;
    include?: Prisma.ParticipationsInclude<ExtArgs> | null;
    where: Prisma.ParticipationsWhereUniqueInput;
};
export type ParticipationsFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ParticipationsSelect<ExtArgs> | null;
    omit?: Prisma.ParticipationsOmit<ExtArgs> | null;
    include?: Prisma.ParticipationsInclude<ExtArgs> | null;
    where?: Prisma.ParticipationsWhereInput;
    orderBy?: Prisma.ParticipationsOrderByWithRelationInput | Prisma.ParticipationsOrderByWithRelationInput[];
    cursor?: Prisma.ParticipationsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ParticipationsScalarFieldEnum | Prisma.ParticipationsScalarFieldEnum[];
};
export type ParticipationsFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ParticipationsSelect<ExtArgs> | null;
    omit?: Prisma.ParticipationsOmit<ExtArgs> | null;
    include?: Prisma.ParticipationsInclude<ExtArgs> | null;
    where?: Prisma.ParticipationsWhereInput;
    orderBy?: Prisma.ParticipationsOrderByWithRelationInput | Prisma.ParticipationsOrderByWithRelationInput[];
    cursor?: Prisma.ParticipationsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ParticipationsScalarFieldEnum | Prisma.ParticipationsScalarFieldEnum[];
};
export type ParticipationsFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ParticipationsSelect<ExtArgs> | null;
    omit?: Prisma.ParticipationsOmit<ExtArgs> | null;
    include?: Prisma.ParticipationsInclude<ExtArgs> | null;
    where?: Prisma.ParticipationsWhereInput;
    orderBy?: Prisma.ParticipationsOrderByWithRelationInput | Prisma.ParticipationsOrderByWithRelationInput[];
    cursor?: Prisma.ParticipationsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ParticipationsScalarFieldEnum | Prisma.ParticipationsScalarFieldEnum[];
};
export type ParticipationsCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ParticipationsSelect<ExtArgs> | null;
    omit?: Prisma.ParticipationsOmit<ExtArgs> | null;
    include?: Prisma.ParticipationsInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ParticipationsCreateInput, Prisma.ParticipationsUncheckedCreateInput>;
};
export type ParticipationsCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.ParticipationsCreateManyInput | Prisma.ParticipationsCreateManyInput[];
    skipDuplicates?: boolean;
};
export type ParticipationsCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ParticipationsSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ParticipationsOmit<ExtArgs> | null;
    data: Prisma.ParticipationsCreateManyInput | Prisma.ParticipationsCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.ParticipationsIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type ParticipationsUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ParticipationsSelect<ExtArgs> | null;
    omit?: Prisma.ParticipationsOmit<ExtArgs> | null;
    include?: Prisma.ParticipationsInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ParticipationsUpdateInput, Prisma.ParticipationsUncheckedUpdateInput>;
    where: Prisma.ParticipationsWhereUniqueInput;
};
export type ParticipationsUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.ParticipationsUpdateManyMutationInput, Prisma.ParticipationsUncheckedUpdateManyInput>;
    where?: Prisma.ParticipationsWhereInput;
    limit?: number;
};
export type ParticipationsUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ParticipationsSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ParticipationsOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ParticipationsUpdateManyMutationInput, Prisma.ParticipationsUncheckedUpdateManyInput>;
    where?: Prisma.ParticipationsWhereInput;
    limit?: number;
    include?: Prisma.ParticipationsIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type ParticipationsUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ParticipationsSelect<ExtArgs> | null;
    omit?: Prisma.ParticipationsOmit<ExtArgs> | null;
    include?: Prisma.ParticipationsInclude<ExtArgs> | null;
    where: Prisma.ParticipationsWhereUniqueInput;
    create: Prisma.XOR<Prisma.ParticipationsCreateInput, Prisma.ParticipationsUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.ParticipationsUpdateInput, Prisma.ParticipationsUncheckedUpdateInput>;
};
export type ParticipationsDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ParticipationsSelect<ExtArgs> | null;
    omit?: Prisma.ParticipationsOmit<ExtArgs> | null;
    include?: Prisma.ParticipationsInclude<ExtArgs> | null;
    where: Prisma.ParticipationsWhereUniqueInput;
};
export type ParticipationsDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ParticipationsWhereInput;
    limit?: number;
};
export type Participations$oneMembreArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MembresSelect<ExtArgs> | null;
    omit?: Prisma.MembresOmit<ExtArgs> | null;
    include?: Prisma.MembresInclude<ExtArgs> | null;
    where?: Prisma.MembresWhereInput;
};
export type Participations$oneActiviteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ActivitesSelect<ExtArgs> | null;
    omit?: Prisma.ActivitesOmit<ExtArgs> | null;
    include?: Prisma.ActivitesInclude<ExtArgs> | null;
    where?: Prisma.ActivitesWhereInput;
};
export type ParticipationsDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ParticipationsSelect<ExtArgs> | null;
    omit?: Prisma.ParticipationsOmit<ExtArgs> | null;
    include?: Prisma.ParticipationsInclude<ExtArgs> | null;
};
