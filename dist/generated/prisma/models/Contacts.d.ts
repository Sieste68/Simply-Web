import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type ContactsModel = runtime.Types.Result.DefaultSelection<Prisma.$ContactsPayload>;
export type AggregateContacts = {
    _count: ContactsCountAggregateOutputType | null;
    _min: ContactsMinAggregateOutputType | null;
    _max: ContactsMaxAggregateOutputType | null;
};
export type ContactsMinAggregateOutputType = {
    PK_UUID: string | null;
    Nature: string | null;
    Coordonnee: string | null;
    Principal: boolean | null;
    MembreUUID: string | null;
};
export type ContactsMaxAggregateOutputType = {
    PK_UUID: string | null;
    Nature: string | null;
    Coordonnee: string | null;
    Principal: boolean | null;
    MembreUUID: string | null;
};
export type ContactsCountAggregateOutputType = {
    PK_UUID: number;
    Nature: number;
    Coordonnee: number;
    Principal: number;
    MembreUUID: number;
    _all: number;
};
export type ContactsMinAggregateInputType = {
    PK_UUID?: true;
    Nature?: true;
    Coordonnee?: true;
    Principal?: true;
    MembreUUID?: true;
};
export type ContactsMaxAggregateInputType = {
    PK_UUID?: true;
    Nature?: true;
    Coordonnee?: true;
    Principal?: true;
    MembreUUID?: true;
};
export type ContactsCountAggregateInputType = {
    PK_UUID?: true;
    Nature?: true;
    Coordonnee?: true;
    Principal?: true;
    MembreUUID?: true;
    _all?: true;
};
export type ContactsAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ContactsWhereInput;
    orderBy?: Prisma.ContactsOrderByWithRelationInput | Prisma.ContactsOrderByWithRelationInput[];
    cursor?: Prisma.ContactsWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | ContactsCountAggregateInputType;
    _min?: ContactsMinAggregateInputType;
    _max?: ContactsMaxAggregateInputType;
};
export type GetContactsAggregateType<T extends ContactsAggregateArgs> = {
    [P in keyof T & keyof AggregateContacts]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateContacts[P]> : Prisma.GetScalarType<T[P], AggregateContacts[P]>;
};
export type ContactsGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ContactsWhereInput;
    orderBy?: Prisma.ContactsOrderByWithAggregationInput | Prisma.ContactsOrderByWithAggregationInput[];
    by: Prisma.ContactsScalarFieldEnum[] | Prisma.ContactsScalarFieldEnum;
    having?: Prisma.ContactsScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: ContactsCountAggregateInputType | true;
    _min?: ContactsMinAggregateInputType;
    _max?: ContactsMaxAggregateInputType;
};
export type ContactsGroupByOutputType = {
    PK_UUID: string;
    Nature: string;
    Coordonnee: string;
    Principal: boolean;
    MembreUUID: string | null;
    _count: ContactsCountAggregateOutputType | null;
    _min: ContactsMinAggregateOutputType | null;
    _max: ContactsMaxAggregateOutputType | null;
};
export type GetContactsGroupByPayload<T extends ContactsGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<ContactsGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof ContactsGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], ContactsGroupByOutputType[P]> : Prisma.GetScalarType<T[P], ContactsGroupByOutputType[P]>;
}>>;
export type ContactsWhereInput = {
    AND?: Prisma.ContactsWhereInput | Prisma.ContactsWhereInput[];
    OR?: Prisma.ContactsWhereInput[];
    NOT?: Prisma.ContactsWhereInput | Prisma.ContactsWhereInput[];
    PK_UUID?: Prisma.StringFilter<"Contacts"> | string;
    Nature?: Prisma.StringFilter<"Contacts"> | string;
    Coordonnee?: Prisma.StringFilter<"Contacts"> | string;
    Principal?: Prisma.BoolFilter<"Contacts"> | boolean;
    MembreUUID?: Prisma.StringNullableFilter<"Contacts"> | string | null;
    oneMembre?: Prisma.XOR<Prisma.MembresNullableScalarRelationFilter, Prisma.MembresWhereInput> | null;
};
export type ContactsOrderByWithRelationInput = {
    PK_UUID?: Prisma.SortOrder;
    Nature?: Prisma.SortOrder;
    Coordonnee?: Prisma.SortOrder;
    Principal?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    oneMembre?: Prisma.MembresOrderByWithRelationInput;
};
export type ContactsWhereUniqueInput = Prisma.AtLeast<{
    PK_UUID?: string;
    AND?: Prisma.ContactsWhereInput | Prisma.ContactsWhereInput[];
    OR?: Prisma.ContactsWhereInput[];
    NOT?: Prisma.ContactsWhereInput | Prisma.ContactsWhereInput[];
    Nature?: Prisma.StringFilter<"Contacts"> | string;
    Coordonnee?: Prisma.StringFilter<"Contacts"> | string;
    Principal?: Prisma.BoolFilter<"Contacts"> | boolean;
    MembreUUID?: Prisma.StringNullableFilter<"Contacts"> | string | null;
    oneMembre?: Prisma.XOR<Prisma.MembresNullableScalarRelationFilter, Prisma.MembresWhereInput> | null;
}, "PK_UUID">;
export type ContactsOrderByWithAggregationInput = {
    PK_UUID?: Prisma.SortOrder;
    Nature?: Prisma.SortOrder;
    Coordonnee?: Prisma.SortOrder;
    Principal?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    _count?: Prisma.ContactsCountOrderByAggregateInput;
    _max?: Prisma.ContactsMaxOrderByAggregateInput;
    _min?: Prisma.ContactsMinOrderByAggregateInput;
};
export type ContactsScalarWhereWithAggregatesInput = {
    AND?: Prisma.ContactsScalarWhereWithAggregatesInput | Prisma.ContactsScalarWhereWithAggregatesInput[];
    OR?: Prisma.ContactsScalarWhereWithAggregatesInput[];
    NOT?: Prisma.ContactsScalarWhereWithAggregatesInput | Prisma.ContactsScalarWhereWithAggregatesInput[];
    PK_UUID?: Prisma.StringWithAggregatesFilter<"Contacts"> | string;
    Nature?: Prisma.StringWithAggregatesFilter<"Contacts"> | string;
    Coordonnee?: Prisma.StringWithAggregatesFilter<"Contacts"> | string;
    Principal?: Prisma.BoolWithAggregatesFilter<"Contacts"> | boolean;
    MembreUUID?: Prisma.StringNullableWithAggregatesFilter<"Contacts"> | string | null;
};
export type ContactsCreateInput = {
    PK_UUID: string;
    Nature?: string;
    Coordonnee?: string;
    Principal?: boolean;
    oneMembre?: Prisma.MembresCreateNestedOneWithoutAllContactsInput;
};
export type ContactsUncheckedCreateInput = {
    PK_UUID: string;
    Nature?: string;
    Coordonnee?: string;
    Principal?: boolean;
    MembreUUID?: string | null;
};
export type ContactsUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nature?: Prisma.StringFieldUpdateOperationsInput | string;
    Coordonnee?: Prisma.StringFieldUpdateOperationsInput | string;
    Principal?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    oneMembre?: Prisma.MembresUpdateOneWithoutAllContactsNestedInput;
};
export type ContactsUncheckedUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nature?: Prisma.StringFieldUpdateOperationsInput | string;
    Coordonnee?: Prisma.StringFieldUpdateOperationsInput | string;
    Principal?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type ContactsCreateManyInput = {
    PK_UUID: string;
    Nature?: string;
    Coordonnee?: string;
    Principal?: boolean;
    MembreUUID?: string | null;
};
export type ContactsUpdateManyMutationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nature?: Prisma.StringFieldUpdateOperationsInput | string;
    Coordonnee?: Prisma.StringFieldUpdateOperationsInput | string;
    Principal?: Prisma.BoolFieldUpdateOperationsInput | boolean;
};
export type ContactsUncheckedUpdateManyInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nature?: Prisma.StringFieldUpdateOperationsInput | string;
    Coordonnee?: Prisma.StringFieldUpdateOperationsInput | string;
    Principal?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
};
export type ContactsListRelationFilter = {
    every?: Prisma.ContactsWhereInput;
    some?: Prisma.ContactsWhereInput;
    none?: Prisma.ContactsWhereInput;
};
export type ContactsOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type ContactsCountOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    Nature?: Prisma.SortOrder;
    Coordonnee?: Prisma.SortOrder;
    Principal?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
};
export type ContactsMaxOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    Nature?: Prisma.SortOrder;
    Coordonnee?: Prisma.SortOrder;
    Principal?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
};
export type ContactsMinOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    Nature?: Prisma.SortOrder;
    Coordonnee?: Prisma.SortOrder;
    Principal?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
};
export type ContactsCreateNestedManyWithoutOneMembreInput = {
    create?: Prisma.XOR<Prisma.ContactsCreateWithoutOneMembreInput, Prisma.ContactsUncheckedCreateWithoutOneMembreInput> | Prisma.ContactsCreateWithoutOneMembreInput[] | Prisma.ContactsUncheckedCreateWithoutOneMembreInput[];
    connectOrCreate?: Prisma.ContactsCreateOrConnectWithoutOneMembreInput | Prisma.ContactsCreateOrConnectWithoutOneMembreInput[];
    createMany?: Prisma.ContactsCreateManyOneMembreInputEnvelope;
    connect?: Prisma.ContactsWhereUniqueInput | Prisma.ContactsWhereUniqueInput[];
};
export type ContactsUncheckedCreateNestedManyWithoutOneMembreInput = {
    create?: Prisma.XOR<Prisma.ContactsCreateWithoutOneMembreInput, Prisma.ContactsUncheckedCreateWithoutOneMembreInput> | Prisma.ContactsCreateWithoutOneMembreInput[] | Prisma.ContactsUncheckedCreateWithoutOneMembreInput[];
    connectOrCreate?: Prisma.ContactsCreateOrConnectWithoutOneMembreInput | Prisma.ContactsCreateOrConnectWithoutOneMembreInput[];
    createMany?: Prisma.ContactsCreateManyOneMembreInputEnvelope;
    connect?: Prisma.ContactsWhereUniqueInput | Prisma.ContactsWhereUniqueInput[];
};
export type ContactsUpdateManyWithoutOneMembreNestedInput = {
    create?: Prisma.XOR<Prisma.ContactsCreateWithoutOneMembreInput, Prisma.ContactsUncheckedCreateWithoutOneMembreInput> | Prisma.ContactsCreateWithoutOneMembreInput[] | Prisma.ContactsUncheckedCreateWithoutOneMembreInput[];
    connectOrCreate?: Prisma.ContactsCreateOrConnectWithoutOneMembreInput | Prisma.ContactsCreateOrConnectWithoutOneMembreInput[];
    upsert?: Prisma.ContactsUpsertWithWhereUniqueWithoutOneMembreInput | Prisma.ContactsUpsertWithWhereUniqueWithoutOneMembreInput[];
    createMany?: Prisma.ContactsCreateManyOneMembreInputEnvelope;
    set?: Prisma.ContactsWhereUniqueInput | Prisma.ContactsWhereUniqueInput[];
    disconnect?: Prisma.ContactsWhereUniqueInput | Prisma.ContactsWhereUniqueInput[];
    delete?: Prisma.ContactsWhereUniqueInput | Prisma.ContactsWhereUniqueInput[];
    connect?: Prisma.ContactsWhereUniqueInput | Prisma.ContactsWhereUniqueInput[];
    update?: Prisma.ContactsUpdateWithWhereUniqueWithoutOneMembreInput | Prisma.ContactsUpdateWithWhereUniqueWithoutOneMembreInput[];
    updateMany?: Prisma.ContactsUpdateManyWithWhereWithoutOneMembreInput | Prisma.ContactsUpdateManyWithWhereWithoutOneMembreInput[];
    deleteMany?: Prisma.ContactsScalarWhereInput | Prisma.ContactsScalarWhereInput[];
};
export type ContactsUncheckedUpdateManyWithoutOneMembreNestedInput = {
    create?: Prisma.XOR<Prisma.ContactsCreateWithoutOneMembreInput, Prisma.ContactsUncheckedCreateWithoutOneMembreInput> | Prisma.ContactsCreateWithoutOneMembreInput[] | Prisma.ContactsUncheckedCreateWithoutOneMembreInput[];
    connectOrCreate?: Prisma.ContactsCreateOrConnectWithoutOneMembreInput | Prisma.ContactsCreateOrConnectWithoutOneMembreInput[];
    upsert?: Prisma.ContactsUpsertWithWhereUniqueWithoutOneMembreInput | Prisma.ContactsUpsertWithWhereUniqueWithoutOneMembreInput[];
    createMany?: Prisma.ContactsCreateManyOneMembreInputEnvelope;
    set?: Prisma.ContactsWhereUniqueInput | Prisma.ContactsWhereUniqueInput[];
    disconnect?: Prisma.ContactsWhereUniqueInput | Prisma.ContactsWhereUniqueInput[];
    delete?: Prisma.ContactsWhereUniqueInput | Prisma.ContactsWhereUniqueInput[];
    connect?: Prisma.ContactsWhereUniqueInput | Prisma.ContactsWhereUniqueInput[];
    update?: Prisma.ContactsUpdateWithWhereUniqueWithoutOneMembreInput | Prisma.ContactsUpdateWithWhereUniqueWithoutOneMembreInput[];
    updateMany?: Prisma.ContactsUpdateManyWithWhereWithoutOneMembreInput | Prisma.ContactsUpdateManyWithWhereWithoutOneMembreInput[];
    deleteMany?: Prisma.ContactsScalarWhereInput | Prisma.ContactsScalarWhereInput[];
};
export type ContactsCreateWithoutOneMembreInput = {
    PK_UUID: string;
    Nature?: string;
    Coordonnee?: string;
    Principal?: boolean;
};
export type ContactsUncheckedCreateWithoutOneMembreInput = {
    PK_UUID: string;
    Nature?: string;
    Coordonnee?: string;
    Principal?: boolean;
};
export type ContactsCreateOrConnectWithoutOneMembreInput = {
    where: Prisma.ContactsWhereUniqueInput;
    create: Prisma.XOR<Prisma.ContactsCreateWithoutOneMembreInput, Prisma.ContactsUncheckedCreateWithoutOneMembreInput>;
};
export type ContactsCreateManyOneMembreInputEnvelope = {
    data: Prisma.ContactsCreateManyOneMembreInput | Prisma.ContactsCreateManyOneMembreInput[];
    skipDuplicates?: boolean;
};
export type ContactsUpsertWithWhereUniqueWithoutOneMembreInput = {
    where: Prisma.ContactsWhereUniqueInput;
    update: Prisma.XOR<Prisma.ContactsUpdateWithoutOneMembreInput, Prisma.ContactsUncheckedUpdateWithoutOneMembreInput>;
    create: Prisma.XOR<Prisma.ContactsCreateWithoutOneMembreInput, Prisma.ContactsUncheckedCreateWithoutOneMembreInput>;
};
export type ContactsUpdateWithWhereUniqueWithoutOneMembreInput = {
    where: Prisma.ContactsWhereUniqueInput;
    data: Prisma.XOR<Prisma.ContactsUpdateWithoutOneMembreInput, Prisma.ContactsUncheckedUpdateWithoutOneMembreInput>;
};
export type ContactsUpdateManyWithWhereWithoutOneMembreInput = {
    where: Prisma.ContactsScalarWhereInput;
    data: Prisma.XOR<Prisma.ContactsUpdateManyMutationInput, Prisma.ContactsUncheckedUpdateManyWithoutOneMembreInput>;
};
export type ContactsScalarWhereInput = {
    AND?: Prisma.ContactsScalarWhereInput | Prisma.ContactsScalarWhereInput[];
    OR?: Prisma.ContactsScalarWhereInput[];
    NOT?: Prisma.ContactsScalarWhereInput | Prisma.ContactsScalarWhereInput[];
    PK_UUID?: Prisma.StringFilter<"Contacts"> | string;
    Nature?: Prisma.StringFilter<"Contacts"> | string;
    Coordonnee?: Prisma.StringFilter<"Contacts"> | string;
    Principal?: Prisma.BoolFilter<"Contacts"> | boolean;
    MembreUUID?: Prisma.StringNullableFilter<"Contacts"> | string | null;
};
export type ContactsCreateManyOneMembreInput = {
    PK_UUID: string;
    Nature?: string;
    Coordonnee?: string;
    Principal?: boolean;
};
export type ContactsUpdateWithoutOneMembreInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nature?: Prisma.StringFieldUpdateOperationsInput | string;
    Coordonnee?: Prisma.StringFieldUpdateOperationsInput | string;
    Principal?: Prisma.BoolFieldUpdateOperationsInput | boolean;
};
export type ContactsUncheckedUpdateWithoutOneMembreInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nature?: Prisma.StringFieldUpdateOperationsInput | string;
    Coordonnee?: Prisma.StringFieldUpdateOperationsInput | string;
    Principal?: Prisma.BoolFieldUpdateOperationsInput | boolean;
};
export type ContactsUncheckedUpdateManyWithoutOneMembreInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nature?: Prisma.StringFieldUpdateOperationsInput | string;
    Coordonnee?: Prisma.StringFieldUpdateOperationsInput | string;
    Principal?: Prisma.BoolFieldUpdateOperationsInput | boolean;
};
export type ContactsSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    Nature?: boolean;
    Coordonnee?: boolean;
    Principal?: boolean;
    MembreUUID?: boolean;
    oneMembre?: boolean | Prisma.Contacts$oneMembreArgs<ExtArgs>;
}, ExtArgs["result"]["contacts"]>;
export type ContactsSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    Nature?: boolean;
    Coordonnee?: boolean;
    Principal?: boolean;
    MembreUUID?: boolean;
    oneMembre?: boolean | Prisma.Contacts$oneMembreArgs<ExtArgs>;
}, ExtArgs["result"]["contacts"]>;
export type ContactsSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    Nature?: boolean;
    Coordonnee?: boolean;
    Principal?: boolean;
    MembreUUID?: boolean;
    oneMembre?: boolean | Prisma.Contacts$oneMembreArgs<ExtArgs>;
}, ExtArgs["result"]["contacts"]>;
export type ContactsSelectScalar = {
    PK_UUID?: boolean;
    Nature?: boolean;
    Coordonnee?: boolean;
    Principal?: boolean;
    MembreUUID?: boolean;
};
export type ContactsOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"PK_UUID" | "Nature" | "Coordonnee" | "Principal" | "MembreUUID", ExtArgs["result"]["contacts"]>;
export type ContactsInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneMembre?: boolean | Prisma.Contacts$oneMembreArgs<ExtArgs>;
};
export type ContactsIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneMembre?: boolean | Prisma.Contacts$oneMembreArgs<ExtArgs>;
};
export type ContactsIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneMembre?: boolean | Prisma.Contacts$oneMembreArgs<ExtArgs>;
};
export type $ContactsPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Contacts";
    objects: {
        oneMembre: Prisma.$MembresPayload<ExtArgs> | null;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        PK_UUID: string;
        Nature: string;
        Coordonnee: string;
        Principal: boolean;
        MembreUUID: string | null;
    }, ExtArgs["result"]["contacts"]>;
    composites: {};
};
export type ContactsGetPayload<S extends boolean | null | undefined | ContactsDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$ContactsPayload, S>;
export type ContactsCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<ContactsFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: ContactsCountAggregateInputType | true;
};
export interface ContactsDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Contacts'];
        meta: {
            name: 'Contacts';
        };
    };
    findUnique<T extends ContactsFindUniqueArgs>(args: Prisma.SelectSubset<T, ContactsFindUniqueArgs<ExtArgs>>): Prisma.Prisma__ContactsClient<runtime.Types.Result.GetResult<Prisma.$ContactsPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends ContactsFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, ContactsFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__ContactsClient<runtime.Types.Result.GetResult<Prisma.$ContactsPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends ContactsFindFirstArgs>(args?: Prisma.SelectSubset<T, ContactsFindFirstArgs<ExtArgs>>): Prisma.Prisma__ContactsClient<runtime.Types.Result.GetResult<Prisma.$ContactsPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends ContactsFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, ContactsFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__ContactsClient<runtime.Types.Result.GetResult<Prisma.$ContactsPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends ContactsFindManyArgs>(args?: Prisma.SelectSubset<T, ContactsFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ContactsPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends ContactsCreateArgs>(args: Prisma.SelectSubset<T, ContactsCreateArgs<ExtArgs>>): Prisma.Prisma__ContactsClient<runtime.Types.Result.GetResult<Prisma.$ContactsPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends ContactsCreateManyArgs>(args?: Prisma.SelectSubset<T, ContactsCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends ContactsCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, ContactsCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ContactsPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends ContactsDeleteArgs>(args: Prisma.SelectSubset<T, ContactsDeleteArgs<ExtArgs>>): Prisma.Prisma__ContactsClient<runtime.Types.Result.GetResult<Prisma.$ContactsPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends ContactsUpdateArgs>(args: Prisma.SelectSubset<T, ContactsUpdateArgs<ExtArgs>>): Prisma.Prisma__ContactsClient<runtime.Types.Result.GetResult<Prisma.$ContactsPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends ContactsDeleteManyArgs>(args?: Prisma.SelectSubset<T, ContactsDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends ContactsUpdateManyArgs>(args: Prisma.SelectSubset<T, ContactsUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends ContactsUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, ContactsUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ContactsPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends ContactsUpsertArgs>(args: Prisma.SelectSubset<T, ContactsUpsertArgs<ExtArgs>>): Prisma.Prisma__ContactsClient<runtime.Types.Result.GetResult<Prisma.$ContactsPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends ContactsCountArgs>(args?: Prisma.Subset<T, ContactsCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], ContactsCountAggregateOutputType> : number>;
    aggregate<T extends ContactsAggregateArgs>(args: Prisma.Subset<T, ContactsAggregateArgs>): Prisma.PrismaPromise<GetContactsAggregateType<T>>;
    groupBy<T extends ContactsGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: ContactsGroupByArgs['orderBy'];
    } : {
        orderBy?: ContactsGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, ContactsGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetContactsGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: ContactsFieldRefs;
}
export interface Prisma__ContactsClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    oneMembre<T extends Prisma.Contacts$oneMembreArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Contacts$oneMembreArgs<ExtArgs>>): Prisma.Prisma__MembresClient<runtime.Types.Result.GetResult<Prisma.$MembresPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface ContactsFieldRefs {
    readonly PK_UUID: Prisma.FieldRef<"Contacts", 'String'>;
    readonly Nature: Prisma.FieldRef<"Contacts", 'String'>;
    readonly Coordonnee: Prisma.FieldRef<"Contacts", 'String'>;
    readonly Principal: Prisma.FieldRef<"Contacts", 'Boolean'>;
    readonly MembreUUID: Prisma.FieldRef<"Contacts", 'String'>;
}
export type ContactsFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ContactsSelect<ExtArgs> | null;
    omit?: Prisma.ContactsOmit<ExtArgs> | null;
    include?: Prisma.ContactsInclude<ExtArgs> | null;
    where: Prisma.ContactsWhereUniqueInput;
};
export type ContactsFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ContactsSelect<ExtArgs> | null;
    omit?: Prisma.ContactsOmit<ExtArgs> | null;
    include?: Prisma.ContactsInclude<ExtArgs> | null;
    where: Prisma.ContactsWhereUniqueInput;
};
export type ContactsFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ContactsSelect<ExtArgs> | null;
    omit?: Prisma.ContactsOmit<ExtArgs> | null;
    include?: Prisma.ContactsInclude<ExtArgs> | null;
    where?: Prisma.ContactsWhereInput;
    orderBy?: Prisma.ContactsOrderByWithRelationInput | Prisma.ContactsOrderByWithRelationInput[];
    cursor?: Prisma.ContactsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ContactsScalarFieldEnum | Prisma.ContactsScalarFieldEnum[];
};
export type ContactsFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ContactsSelect<ExtArgs> | null;
    omit?: Prisma.ContactsOmit<ExtArgs> | null;
    include?: Prisma.ContactsInclude<ExtArgs> | null;
    where?: Prisma.ContactsWhereInput;
    orderBy?: Prisma.ContactsOrderByWithRelationInput | Prisma.ContactsOrderByWithRelationInput[];
    cursor?: Prisma.ContactsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ContactsScalarFieldEnum | Prisma.ContactsScalarFieldEnum[];
};
export type ContactsFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ContactsSelect<ExtArgs> | null;
    omit?: Prisma.ContactsOmit<ExtArgs> | null;
    include?: Prisma.ContactsInclude<ExtArgs> | null;
    where?: Prisma.ContactsWhereInput;
    orderBy?: Prisma.ContactsOrderByWithRelationInput | Prisma.ContactsOrderByWithRelationInput[];
    cursor?: Prisma.ContactsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ContactsScalarFieldEnum | Prisma.ContactsScalarFieldEnum[];
};
export type ContactsCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ContactsSelect<ExtArgs> | null;
    omit?: Prisma.ContactsOmit<ExtArgs> | null;
    include?: Prisma.ContactsInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ContactsCreateInput, Prisma.ContactsUncheckedCreateInput>;
};
export type ContactsCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.ContactsCreateManyInput | Prisma.ContactsCreateManyInput[];
    skipDuplicates?: boolean;
};
export type ContactsCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ContactsSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ContactsOmit<ExtArgs> | null;
    data: Prisma.ContactsCreateManyInput | Prisma.ContactsCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.ContactsIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type ContactsUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ContactsSelect<ExtArgs> | null;
    omit?: Prisma.ContactsOmit<ExtArgs> | null;
    include?: Prisma.ContactsInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ContactsUpdateInput, Prisma.ContactsUncheckedUpdateInput>;
    where: Prisma.ContactsWhereUniqueInput;
};
export type ContactsUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.ContactsUpdateManyMutationInput, Prisma.ContactsUncheckedUpdateManyInput>;
    where?: Prisma.ContactsWhereInput;
    limit?: number;
};
export type ContactsUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ContactsSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ContactsOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ContactsUpdateManyMutationInput, Prisma.ContactsUncheckedUpdateManyInput>;
    where?: Prisma.ContactsWhereInput;
    limit?: number;
    include?: Prisma.ContactsIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type ContactsUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ContactsSelect<ExtArgs> | null;
    omit?: Prisma.ContactsOmit<ExtArgs> | null;
    include?: Prisma.ContactsInclude<ExtArgs> | null;
    where: Prisma.ContactsWhereUniqueInput;
    create: Prisma.XOR<Prisma.ContactsCreateInput, Prisma.ContactsUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.ContactsUpdateInput, Prisma.ContactsUncheckedUpdateInput>;
};
export type ContactsDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ContactsSelect<ExtArgs> | null;
    omit?: Prisma.ContactsOmit<ExtArgs> | null;
    include?: Prisma.ContactsInclude<ExtArgs> | null;
    where: Prisma.ContactsWhereUniqueInput;
};
export type ContactsDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ContactsWhereInput;
    limit?: number;
};
export type Contacts$oneMembreArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MembresSelect<ExtArgs> | null;
    omit?: Prisma.MembresOmit<ExtArgs> | null;
    include?: Prisma.MembresInclude<ExtArgs> | null;
    where?: Prisma.MembresWhereInput;
};
export type ContactsDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ContactsSelect<ExtArgs> | null;
    omit?: Prisma.ContactsOmit<ExtArgs> | null;
    include?: Prisma.ContactsInclude<ExtArgs> | null;
};
